//skinController.js
const fs = require("fs");
const path = require("path");
const pool = require("../db/connection");

// ✅ Analyze and Recommend Products using Cohere AI
exports.analyzeSkin = async (req, res) => {
  const form = req.body;
  const userId = req.user?.id || null;

  try {
    // 1. Save user input
    const conn = await pool.getConnection();
    await conn.execute(
      `INSERT INTO skin_details 
        (user_id, age, skin_type, concerns, sun_exposure, water_intake, sleep_hours, sunscreen, location, allergies, routine, stress_level, extra_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        form.age,
        form.skinType,
        form.concerns,
        form.sunExposure,
        form.waterIntake,
        form.sleepHours,
        form.sunscreen,
        form.location,
        form.allergies,
        form.routine,
        form.stressLevel,
        form.extraNote,
      ]
    );
    conn.release();

    // 2. Read products from local JSON
    const productData = fs.readFileSync(
      path.join(__dirname, "../data/products.json"),
      "utf8"
    );
    const products = JSON.parse(productData);

    // 3. Rule-based recommendation (offline, no external model)
    const userSkinType = String(form.skinType || "").toLowerCase();
    const userConcerns = String(form.concerns || "")
      .toLowerCase()
      .split(/[,/]| and | & |\n|\s+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const sunExposure = String(form.sunExposure || "").toLowerCase();
    const waterIntake = String(form.waterIntake || "").toLowerCase();
    const ageNum = Number(form.age || 0) || 0;
    const usesSunscreen = String(form.sunscreen || "").toLowerCase();

    const concernKeywordsBySkinType = {
      oily: ["oil control", "mattify", "acne", "pore", "sebum"],
      dry: ["hydration", "dryness", "moistur", "soothing", "calming", "aloe"],
      sensitive: ["soothing", "calming", "sensitive", "aloe", "gentle"],
      combination: ["hydration", "oil control", "balance"],
      normal: ["hydration", "glow", "gentle"],
    };

    function tokenizePurpose(purpose) {
      return String(purpose || "")
        .toLowerCase()
        .split(/[,/]| and | & |\n|\s+/)
        .map((t) => t.trim())
        .filter(Boolean);
    }

    function scoreProduct(product) {
      const purposeTokens = tokenizePurpose(product.purpose);

      let score = 0;

      // Concern matches
      const matchedConcerns = new Set();
      for (const c of userConcerns) {
        if (c && purposeTokens.some((t) => t.includes(c) || c.includes(t))) {
          matchedConcerns.add(c);
          score += 3; // direct concern match is strong
        }
      }

      // Skin type heuristics
      const skinHints = concernKeywordsBySkinType[userSkinType] || [];
      for (const hint of skinHints) {
        if (purposeTokens.some((t) => t.includes(hint))) {
          score += 2;
        }
      }

      // Sun exposure and sunscreen habits
      if (sunExposure.includes("high") || usesSunscreen.includes("no")) {
        if (purposeTokens.some((t) => t.includes("sun") || t.includes("spf"))) {
          score += 2;
        }
      }

      // Low water intake favors hydration
      if (waterIntake.includes("low") || waterIntake.includes("1") || waterIntake.includes("<")) {
        if (purposeTokens.some((t) => t.includes("hydration") || t.includes("dryness") || t.includes("moistur"))) {
          score += 2;
        }
      }

      // Age favors anti-aging above 30
      if (ageNum >= 30) {
        if (purposeTokens.some((t) => t.includes("anti-aging") || t.includes("wrinkle") || t.includes("firm"))) {
          score += 2;
        }
      }

      // Mild boost for products with higher rating
      const ratingNum = Number(product.rating || 0) || 0;
      score += Math.min(2, Math.max(0, ratingNum - 3.5));

      return { score, matchedConcerns: Array.from(matchedConcerns), purposeTokens };
    }

    function buildReason(product, analysis) {
      const clauses = [];

      // Primary concern-driven clause
      if (analysis.matchedConcerns.length > 0) {
        const listed = analysis.matchedConcerns.slice(0, 2).join(" and ");
        if (product.type) {
          clauses.push(`Addresses ${listed} with a ${String(product.type).toLowerCase()} formula`);
        } else {
          clauses.push(`Addresses ${listed}`);
        }
      }

      // Skin type suitability clause
      const purposeHas = (kw) => analysis.purposeTokens.some((t) => t.includes(kw));
      if (userSkinType === "oily" && (purposeHas("oil") || purposeHas("matt"))) {
        clauses.push("helps control excess oil and shine for oily skin");
      }
      if (userSkinType === "dry" && (purposeHas("hydration") || purposeHas("dry"))) {
        clauses.push("boosts long-lasting hydration for dry skin");
      }
      if (userSkinType === "sensitive" && (purposeHas("sooth") || purposeHas("calm") || purposeHas("gentle"))) {
        clauses.push("uses a gentle, calming blend suitable for sensitive skin");
      }
      if (userSkinType === "combination" && (purposeHas("balance") || purposeHas("oil") || purposeHas("hydration"))) {
        clauses.push("balances T‑zone oil with lightweight hydration for combination skin");
      }

      // Contextual boosters
      if ((sunExposure.includes("high") || usesSunscreen.includes("no")) && (purposeHas("sun") || purposeHas("spf"))) {
        clauses.push("adds support against high sun exposure");
      }
      if ((waterIntake.includes("low") || waterIntake.includes("1") || waterIntake.includes("<")) && (purposeHas("hydration") || purposeHas("moistur"))) {
        clauses.push("replenishes moisture to offset low water intake");
      }
      if (ageNum >= 30 && (purposeHas("anti-aging") || purposeHas("wrinkle") || purposeHas("firm"))) {
        clauses.push("supports early anti‑aging needs");
      }

      // Fallback: use product description if no personalized clauses
      if (clauses.length === 0) {
        return product.description || "Suitable based on your skin profile.";
      }

      // Turn clauses into 1–2 natural sentences
      const first = clauses[0];
      const second = clauses.find((c, idx) => idx > 0 && c !== first);
      const firstSentence = first.endsWith(".") ? first : `${first}.`;

      if (!second) {
        return firstSentence;
      }

      const secondSentence = second.endsWith(".") ? second : `${second}.`;
      return `${firstSentence} ${secondSentence}`;
    }

    const analyzed = products.map((p) => ({ product: p, analysis: scoreProduct(p) }));
    analyzed.sort((a, b) => b.analysis.score - a.analysis.score);
    const top = analyzed.slice(0, 3).map(({ product, analysis }) => ({
      ...product,
      reason: buildReason(product, analysis),
    }));
    const recommendations = top;

    res.status(200).json({
      success: true,
      recommendations,
    });
  } catch (err) {
    console.error("❌ Analyze error:", err.message);
    return res.status(500).json({ success: false, error: err.message });
  }
};

// ✅ Handle click tracking
exports.trackProductClick = async (req, res) => {
  const { productName } = req.body;
  console.log(`User clicked: ${productName}`);
  res.status(200).json({ success: true, message: "Click tracked" });
};

// ✅ Recommend similar products
exports.getSimilarProducts = async (req, res) => {
  const { productName } = req.body;
  const productData = fs.readFileSync(
    path.join(__dirname, "../data/products.json"),
    "utf8"
  );
  const products = JSON.parse(productData);

  const similar = products
    .filter((p) => p.name !== productName)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);

  res.status(200).json({ success: true, similar });
};

// ✅ Admin: Fetch all user skin results (correct column: id)
exports.getAllSkinResults = async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.execute(
      `SELECT sd.id, u.name AS user_name, sd.age, sd.skin_type, sd.concerns, 
              sd.sun_exposure, sd.water_intake, sd.sleep_hours, sd.sunscreen, 
              sd.location, sd.allergies, sd.routine, sd.stress_level, sd.extra_note, 
              sd.submitted_at
       FROM skin_details sd
       JOIN users u ON sd.user_id = u.id
       ORDER BY sd.submitted_at DESC`
    );
    conn.release();
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error("❌ Fetch Skin Results Error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Admin: Update a skin result (use id)
exports.updateSkinResult = async (req, res) => {
  const { id } = req.params;
  const {
    age,
    skin_type,
    concerns,
    sun_exposure,
    water_intake,
    sleep_hours,
    sunscreen,
    location,
    allergies,
    routine,
    stress_level,
    extra_note,
  } = req.body;

  try {
    const conn = await pool.getConnection();
    await conn.execute(
      `UPDATE skin_details 
       SET age=?, skin_type=?, concerns=?, sun_exposure=?, water_intake=?, 
           sleep_hours=?, sunscreen=?, location=?, allergies=?, routine=?, 
           stress_level=?, extra_note=?
       WHERE id=?`,
      [
        age,
        skin_type,
        concerns,
        sun_exposure,
        water_intake,
        sleep_hours,
        sunscreen,
        location,
        allergies,
        routine,
        stress_level,
        extra_note,
        id,
      ]
    );
    conn.release();
    res.status(200).json({ success: true, message: "Skin result updated" });
  } catch (err) {
    console.error("❌ Update error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Admin: Delete a skin result (use id)
exports.deleteSkinResult = async (req, res) => {
  const { id } = req.params;
  try {
    const conn = await pool.getConnection();
    await conn.execute(`DELETE FROM skin_details WHERE id=?`, [id]);
    conn.release();
    res.status(200).json({ success: true, message: "Skin result deleted" });
  } catch (err) {
    console.error("❌ Delete error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};
