const pool = require("../db/connection");

exports.addFeedback = async (req, res) => {
  const { user_id, name, email, message } = req.body;
  try {
    const conn = await pool.getConnection();
    await conn.execute(
      "INSERT INTO feedbacks (user_id, name, email, message) VALUES (?, ?, ?, ?)",
      [user_id, name, email, message]
    );
    conn.release();
    res.json({ success: true, message: "Feedback saved" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getFeedbacks = async (req, res) => {
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.execute("SELECT * FROM feedbacks ORDER BY created_at DESC");
    conn.release();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.deleteFeedback = async (req, res) => {
  const { id } = req.params;
  try {
    const conn = await pool.getConnection();
    await conn.execute("DELETE FROM feedbacks WHERE id = ?", [id]);
    conn.release();
    res.json({ success: true, message: "Feedback deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
