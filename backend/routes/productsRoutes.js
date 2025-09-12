const express = require("express");
const router = express.Router();
const productsController = require("../controllers/productsController");
const { authMiddleware, verifyAdmin } = require("../middleware/authMiddleware");

// Public
router.get("/", productsController.getProducts);

// Admin only
router.post("/", authMiddleware, verifyAdmin, productsController.addProduct);
router.put("/:id", authMiddleware, verifyAdmin, productsController.updateProduct);
router.delete("/:id", authMiddleware, verifyAdmin, productsController.deleteProduct);

module.exports = router;
