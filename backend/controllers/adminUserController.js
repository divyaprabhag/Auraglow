//adminUserController.js
const pool = require("../db/connection");
const bcrypt = require("bcrypt");
const sendMail = require("../utils/sendMail");

// ✅ GET all users
exports.getAllUsers = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }
    const [rows] = await pool.query("SELECT id, name, email, role_id FROM users");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Server error" });
  }
};

exports.createUser = async (req, res) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }

  const { name, email, role_id } = req.body;
  const plainPassword = Math.random().toString(36).slice(-8);
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  try {
    const [result] = await pool.query(
      "INSERT INTO users (name, email, password, role_id, is_verified) VALUES (?, ?, ?, ?, 1)",
      [name, email.toLowerCase(), hashedPassword, role_id]
    );

    const roleName = role_id == 2 ? "admin" : "user";
    await sendMail(
      email,
      `Hi ${name},\n\nYour account has been created as a ${roleName}.\n\nEmail: ${email}\nPassword: ${plainPassword}\n\nPlease login and change your password.`,
      "Your Credentials for AuraGlow"
    );

    res.status(201).json({ message: "User created & credentials sent", userId: result.insertId });
  } catch (err) {
    console.error("Error creating user:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// ✅ UPDATE user
exports.updateUser = async (req, res) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }

  const { id } = req.params;
  const { name, email, role_id } = req.body;

  try {
    await pool.query(
      "UPDATE users SET name = ?, email = ?, role_id = ? WHERE id = ?",
      [name, email, role_id, id]
    );
    res.json({ message: "User updated" });
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// // ✅ DELETE user
// exports.deleteUser = async (req, res) => {
//   if (!req.user || req.user.role !== "admin") {
//     return res.status(403).json({ message: "Access denied" });
//   }

//   const { id } = req.params;
//   try {
//     await pool.query("DELETE FROM users WHERE id = ?", [id]);
//     res.json({ message: "User deleted" });
//   } catch (err) {
//     console.error("Error deleting user:", err);
//     res.status(500).json({ error: "Server error" });
//   }
// };



// ✅ DELETE user with related records
exports.deleteUser = async (req, res) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied" });
  }

  const { id } = req.params;

  try {
    // 1️⃣ Delete related data from child tables
    await pool.query("DELETE FROM blog_likes WHERE user_id = ?", [id]);
    // Add other related tables here, for example:
    // await pool.query("DELETE FROM orders WHERE user_id = ?", [id]);
    // await pool.query("DELETE FROM user_feedback WHERE user_id = ?", [id]);

    // 2️⃣ Delete the user
    await pool.query("DELETE FROM users WHERE id = ?", [id]);

    res.json({ message: "User and all related records deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: "Server error" });
  }
};
