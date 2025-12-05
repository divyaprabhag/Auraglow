//blogController.js
const pool = require("../db/connection");

// ✅ Fetch all blogs with like counts + user-specific liked status
exports.getBlogs = async (req, res) => {
  const userId = req.user?.id || null;
  const userRole = req.user?.role || "user"; // ✅ role from decoded cookie

  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.execute(
      `SELECT 
         b.id, b.image_url, b.title, b.category, b.description,
         (SELECT COUNT(*) FROM blog_likes WHERE blog_id = b.id) AS likeCount,
         (SELECT COUNT(*) FROM blog_likes WHERE blog_id = b.id AND user_id = ?) AS likedByUser
       FROM blogs b ORDER BY b.id DESC`,
      [userId]
    );
    conn.release();

    const blogsWithLikes = rows.map((blog) => ({
      ...blog,
      liked: blog.likedByUser > 0,
    }));

    // ✅ Send role in response
    return res.status(200).json({ blogs: blogsWithLikes, role: userRole });
  } catch (err) {
    console.error("❌ Error fetching blogs:", err);
    return res.status(500).json({ error: "Failed to fetch blogs" });
  }
};


// ✅ Create blog (Admin only)
exports.createBlog = async (req, res) => {
  const { image_url, title, category, description } = req.body;
  try {
    const conn = await pool.getConnection();
    await conn.execute(
      `INSERT INTO blogs (image_url, title, category, description)
       VALUES (?, ?, ?, ?)`,
      [image_url, title, category, description]
    );
    conn.release();
    return res.status(201).json({ message: "Blog created successfully" });
  } catch (err) {
    console.error("❌ Blog creation error:", err);
    return res.status(500).json({ error: err.message });
  }
};

// ✅ Update blog (Admin only)
exports.updateBlog = async (req, res) => {
  const { id } = req.params;
  const { image_url, title, category, description } = req.body;
  try {
    const conn = await pool.getConnection();
    await conn.execute(
      `UPDATE blogs
       SET image_url = ?, title = ?, category = ?, description = ?
       WHERE id = ?`,
      [image_url, title, category, description, parseInt(id)]
    );
    conn.release();
    return res.status(200).json({ message: "Blog updated successfully" });
  } catch (err) {
    console.error("❌ Blog update error:", err);
    return res.status(500).json({ error: err.message });
  }
};

// ✅ Delete blog (Admin only)
exports.deleteBlog = async (req, res) => {
  const { id } = req.params;
  try {
    const conn = await pool.getConnection();

    // ✅ Delete related likes first
    await conn.execute("DELETE FROM blog_likes WHERE blog_id = ?", [parseInt(id)]);

    // ✅ Then delete the blog
    await conn.execute("DELETE FROM blogs WHERE id = ?", [parseInt(id)]);

    conn.release();
    return res.status(200).json({ message: "Blog deleted successfully" });
  } catch (err) {
    console.error("❌ Blog deletion error:", err);
    return res.status(500).json({ error: err.message });
  }
};


// ✅ Toggle like/unlike (User only)
exports.likeBlog = async (req, res) => {
  const userId = req.user.id; // ✅ from cookie
  const blogId = req.params.id;

  try {
    const conn = await pool.getConnection();

    const [rows] = await conn.execute(
      "SELECT 1 FROM blog_likes WHERE user_id = ? AND blog_id = ?",
      [userId, blogId]
    );

    if (rows.length > 0) {
      // ✅ Unlike
      await conn.execute(
        "DELETE FROM blog_likes WHERE user_id = ? AND blog_id = ?",
        [userId, blogId]
      );
    } else {
      // ✅ Like
      await conn.execute(
        "INSERT INTO blog_likes (user_id, blog_id) VALUES (?, ?)",
        [userId, blogId]
      );
    }

    conn.release();
    res.status(200).json({ message: "Toggled like" });
  } catch (err) {
    console.error("❌ Like toggle error:", err.message);
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get total likes for a blog
exports.getLikesCount = async (req, res) => {
  const blogId = req.params.id;
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.execute(
      "SELECT COUNT(*) AS totalLikes FROM blog_likes WHERE blog_id = ?",
      [blogId]
    );
    conn.release();
    res.status(200).json({ totalLikes: rows[0].totalLikes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ✅ Get liked blogs for current user
exports.getLikedBlogsByUser = async (req, res) => {
  const userId = req.user.id;
  try {
    const conn = await pool.getConnection();
    const [rows] = await conn.execute(
      "SELECT blog_id FROM blog_likes WHERE user_id = ?",
      [userId]
    );
    conn.release();
    const likedBlogIds = rows.map((r) => r.blog_id);
    res.status(200).json({ likedBlogIds });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
