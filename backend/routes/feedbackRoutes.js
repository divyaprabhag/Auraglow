const express = require("express");
const router = express.Router();
const { authMiddleware, verifyAdmin } = require("../middleware/authMiddleware");
const { addFeedback, getFeedbacks, deleteFeedback } = require("../controllers/feedbackController");

router.post("/", authMiddleware, addFeedback);        // user submits
router.get("/", authMiddleware, verifyAdmin, getFeedbacks);  // admin reads
router.delete("/:id", authMiddleware, verifyAdmin, deleteFeedback); // admin deletes

module.exports = router;
