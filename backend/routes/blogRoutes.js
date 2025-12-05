//blogRoutes.js
const express = require("express");
const router = express.Router();
const blogController = require("../controllers/blogController");
const { authMiddleware, verifyAdmin } = require("../middleware/authMiddleware");

// 🔓 Public Routes
router.get("/likes/:id", blogController.getLikesCount);

// ✅ Protected Routes (Require login via cookie)
router.get("/", authMiddleware, blogController.getBlogs);
router.get("/liked", authMiddleware, blogController.getLikedBlogsByUser);
router.post("/like/:id", authMiddleware, blogController.likeBlog);

// 🔐 Admin Routes (Require admin role via cookie)
router.post("/", authMiddleware, verifyAdmin, blogController.createBlog);
router.put("/:id", authMiddleware, verifyAdmin, blogController.updateBlog);
router.delete("/:id", authMiddleware, verifyAdmin, blogController.deleteBlog);

module.exports = router;
