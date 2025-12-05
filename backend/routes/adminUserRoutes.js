//adminUserRoutes.js
const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/adminUserController");

const { authMiddleware, verifyAdmin } = require("../middleware/authMiddleware"); // ✅ Use updated middleware

// ✅ Route prefix: /api/admin/users

// 🔐 Admin-only routes
router.get("/users", authMiddleware, verifyAdmin, getAllUsers);     // Read all users
router.post("/users", authMiddleware, verifyAdmin, createUser);     // Create user
router.put("/users/:id", authMiddleware, verifyAdmin, updateUser);  // Update user
router.delete("/users/:id", authMiddleware, verifyAdmin, deleteUser); // Delete user

module.exports = router;
