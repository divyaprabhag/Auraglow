//skinRoutes.js
const express = require("express");
const router = express.Router();
const { authMiddleware, verifyAdmin } = require("../middleware/authMiddleware");
const skinController = require("../controllers/skinController");

// ✅ Analyze skin and get AI recommendations (Authenticated Users)
router.post("/analyze", authMiddleware, skinController.analyzeSkin);

// ✅ Track product clicks (Authenticated Users)
router.post("/track-click", authMiddleware, skinController.trackProductClick);

// ✅ Get similar products (Authenticated Users)
router.post("/similar", authMiddleware, skinController.getSimilarProducts);

// ✅ Admin: Get all user skin results
router.get("/results", authMiddleware, verifyAdmin, skinController.getAllSkinResults);

// ✅ Admin: Update a specific skin result
router.put("/results/:id", authMiddleware, verifyAdmin, skinController.updateSkinResult);

// ✅ Admin: Delete a specific skin result
router.delete("/results/:id", authMiddleware, verifyAdmin, skinController.deleteSkinResult);

module.exports = router;
