const db = require('../db/connection'); // Adjust path as needed

const getCounts = async (req, res) => {
  try {
    const [users] = await db.query('SELECT COUNT(*) AS userCount FROM users');
    const [products] = await db.query('SELECT COUNT(*) AS productCount FROM products');
    const [feedbacks] = await db.query('SELECT COUNT(*) AS feedbackCount FROM feedbacks');
    const [skinTests] = await db.query('SELECT COUNT(*) AS skinTestCount FROM skin_details');

    res.json({
      success: true,
      data: {
        userCount: users[0].userCount,
        productCount: products[0].productCount,
        feedbackCount: feedbacks[0].feedbackCount,
        skinTestCount: skinTests[0].skinTestCount,
      }
    });
  } catch (error) {
    console.error("Count Fetch Error:", error);
    res.status(500).json({ success: false, message: "Error fetching counts" });
  }
};

module.exports = { getCounts };
