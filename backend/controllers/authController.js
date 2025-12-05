//authController.js
const pool = require("../db/connection");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");
require("dotenv").config();

exports.signup = async (req, res) => {
  const { name, email, password, phone } = req.body;

  try {
    const conn = await pool.getConnection();
    const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();
const role_id = email.toLowerCase() === adminEmail ? 2 : 1;


    const [result] = await conn.execute(
      `SELECT * FROM users WHERE LOWER(email) = ?`,
      [email.toLowerCase()]
    );

    if (result.length > 0) {
      conn.release();
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = Math.floor(100000 + Math.random() * 900000);

    await conn.execute(
      `INSERT INTO users (name, email, password, phone, role_id, is_verified, otp)
       VALUES (?, ?, ?, ?, ?, 0, ?)`,
      [name, email.toLowerCase(), hashedPassword, phone, role_id, otp]
    );

    conn.release();
    await sendMail(email, `Your AuraGlow OTP is ${otp}`, "AuraGlow - Email Verification");

    res.status(200).json({ message: "Signup successful. OTP sent to email." });
  } catch (err) {
    res.status(500).json({ message: "Signup failed", error: err.message });
  }
};

exports.verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const conn = await pool.getConnection();

    const [result] = await conn.execute(
      `SELECT * FROM users WHERE LOWER(email) = ? AND otp = ?`,
      [email.toLowerCase(), otp]
    );

    if (result.length === 0) {
      conn.release();
      return res.status(400).json({ message: "Invalid OTP" });
    }

    await conn.execute(
      `UPDATE users SET is_verified = 1, otp = NULL WHERE LOWER(email) = ?`,
      [email.toLowerCase()]
    );

    conn.release();
    res.status(200).json({ message: "OTP verified successfully" });
  } catch (err) {
    res.status(500).json({ message: "OTP verification failed", error: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const conn = await pool.getConnection();

    const [result] = await conn.execute(
      `SELECT u.id, u.name, u.email, u.password, u.is_verified, r.role_name 
       FROM users u 
       JOIN roles r ON u.role_id = r.role_id 
       WHERE LOWER(u.email) = ?`,
      [email.toLowerCase()]
    );

    conn.release();

    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = result[0];

    if (user.is_verified !== 1) {
      return res.status(403).json({ message: "Email not verified" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role_name.toLowerCase() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // ✅ Send token in HTTP-only cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 1000 // 1 hour
    });

    res.status(200).json({
      message: "Login successful",
      role: user.role_name.toLowerCase(),
      name: user.name,
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

// ✅ Logout (clear cookie)
exports.logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });
  res.status(200).json({ message: "Logged out successfully" });
};

// ✅ New: Auth check endpoint to get logged-in user details
exports.checkAuth = async (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.json({ loggedIn: false });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const conn = await pool.getConnection();
    const [rows] = await conn.execute(
      `SELECT u.id, u.name, u.email, r.role_name 
       FROM users u 
       JOIN roles r ON u.role_id = r.role_id 
       WHERE u.id = ?`,
      [decoded.id]
    );
    conn.release();

    if (rows.length === 0) return res.json({ loggedIn: false });

    const user = rows[0];
    res.json({
      loggedIn: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
      role: user.role_name.toLowerCase(),
    });
  } catch (err) {
    res.json({ loggedIn: false });
  }
};
