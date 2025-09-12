const fs = require("fs");
const path = require("path");
const pool = require("../db/connection");
const { CohereClient } = require("cohere-ai");

const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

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

    // 3. Create prompt for Cohere AI
    const prompt = `
User Skincare Details:
Age: ${form.age}
Skin Type: ${form.skinType}
Concerns: ${form.concerns}
Sun Exposure: ${form.sunExposure}
Water Intake: ${form.waterIntake}
Sleep Hours: ${form.sleepHours}
Sunscreen: ${form.sunscreen}
Location: ${form.location}
Allergies: ${form.allergies}
Routine: ${form.routine}
Stress Level: ${form.stressLevel}

Based on the above data, choose the top 3 most suitable products from the list below:
${products
  .map((p, i) => `\n${i + 1}. ${p.name} - ${p.description}`)
  .join("\n")}

For each recommended product, give a short reason why it suits the user.

Respond in this format:
[
  {
    "name": "Product Name",
    "reason": "Short explanation"
  },
  ...
]
`;

    // 4. Ask Cohere (SDK v5+)
    const response = await cohere.generate({
      model: "command-r-plus",
      prompt,
      maxTokens: 500,
      temperature: 0.7,
    });

    const text = response.generations?.[0]?.text || "";

    // 5. Extract JSON from response
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]") + 1;
    const jsonPart = text.slice(start, end);

    let aiRecommendations = [];
    try {
      aiRecommendations = JSON.parse(jsonPart);
    } catch (err) {
      console.error("❌ Error parsing AI response:", err.message);
    }

    // 6. Merge with product data for full info
    const recommendations = aiRecommendations.map((rec) => {
      const matched = products.find(
        (p) => p.name.toLowerCase() === rec.name.toLowerCase()
      );
      if (matched) {
        return {
          ...matched,
          reason: rec.reason,
        };
      } else {
        return {
          name: rec.name,
          reason: rec.reason,
        };
      }
    });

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
