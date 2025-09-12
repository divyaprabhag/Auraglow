const express = require("express");
const router = express.Router();
const {
  signup,
  verifyOtp,
  login,
  logout,
  checkAuth
} = require("../controllers/authController");

// ✅ Signup
router.post("/signup", signup);

// ✅ Verify OTP
router.post("/verify-otp", verifyOtp);

// ✅ Login (sets cookie)
router.post("/login", login);

// ✅ Logout (clears cookie)
router.post("/logout", logout);

// ✅ Check login status + return user details (used in Feedback & Navbar)
router.get("/check", checkAuth);

module.exports = router;
