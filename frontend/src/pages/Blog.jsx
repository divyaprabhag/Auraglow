//Blog.jsx
import React, { useEffect, useState } from "react";
import styles from "./Blog.module.css";
import { FaPlus, FaEdit, FaTrash, FaHeart } from "react-icons/fa";

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [formData, setFormData] = useState({
    image_url: "",
    title: "",
    category: "Face Care",
    description: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [likesData, setLikesData] = useState({ counts: {}, likedIds: [] });
  const [role, setRole] = useState("user"); // ✅ Now role comes from backend

  // ✅ Fetch Blogs (role included in response)
  const fetchBlogs = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/blogs", {
        method: "GET",
        credentials: "include", // ✅ send cookie
      });
      const data = await res.json();

      if (Array.isArray(data.blogs)) {
        setBlogs(data.blogs);
        setRole(data.role || "user"); // ✅ role from backend response

        // Initialize like counts
        const initialCounts = {};
        data.blogs.forEach((blog) => {
          initialCounts[blog.id] = blog.likeCount || 0;
        });
        setLikesData((prev) => ({
          ...prev,
          counts: initialCounts,
        }));
      } else {
        console.error("⚠️ Invalid blog format:", data);
      }
    } catch (err) {
      console.error("❌ Blog fetch error:", err);
    }
  };

  // ✅ Fetch liked blog IDs for current user
  const fetchLikes = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/blogs/liked", {
        method: "GET",
        credentials: "include",
      });
      const data = await res.json();
      setLikesData((prev) => ({
        ...prev,
        likedIds: data.likedBlogIds || [],
      }));
    } catch (err) {
      console.error("❌ Likes fetch error:", err.message);
    }
  };

  useEffect(() => {
    fetchBlogs();
    fetchLikes();
  }, []);

  const handleInput = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const url = editingId
      ? `http://localhost:5000/api/blogs/${editingId}`
      : "http://localhost:5000/api/blogs";
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errMsg = await res.json();
        throw new Error(errMsg.error || "Something went wrong");
      }

      setFormData({
        image_url: "",
        title: "",
        category: "Face Care",
        description: "",
      });
      setEditingId(null);
      setShowForm(false);
      fetchBlogs();
    } catch (err) {
      console.error("❌ Submit error:", err.message);
    }
  };

  const handleEdit = (blog) => {
    setFormData({
      image_url: blog.image_url || "",
      title: blog.title || "",
      category: blog.category || "Face Care",
      description: blog.description || "",
    });
    setEditingId(blog.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/blogs/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      fetchBlogs();
    } catch (err) {
      console.error("❌ Delete error:", err.message);
    }
  };

  const handleLike = async (blogId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/blogs/like/${blogId}`, {
        method: "POST",
        credentials: "include",
      });

      if (res.ok) {
        const isLiked = likesData.likedIds.includes(blogId);
        const updatedLikedIds = isLiked
          ? likesData.likedIds.filter((id) => id !== blogId)
          : [...likesData.likedIds, blogId];

        const updatedCounts = {
          ...likesData.counts,
          [blogId]: (likesData.counts[blogId] || 0) + (isLiked ? -1 : 1),
        };

        setLikesData({
          likedIds: updatedLikedIds,
          counts: updatedCounts,
        });
      }
    } catch (err) {
      console.error("❌ Like error:", err.message);
    }
  };

  return (
    <div className={styles.blogContainer}>
      {role === "admin" && (
        <div className={styles.blogHeader}>
          <h2>Blogs</h2>
          <button
            className={styles.createButton}
            onClick={() => {
              setFormData({
                image_url: "",
                title: "",
                category: "Face Care",
                description: "",
              });
              setEditingId(null);
              setShowForm(!showForm);
            }}
          >
            <FaPlus style={{ marginRight: "5px" }} />
            {editingId ? "Edit Blog" : "Create Blog"}
          </button>
        </div>
      )}

      {showForm && (
        <form className={styles.formContainer} onSubmit={handleSubmit}>
          <input
            className={styles.formInput}
            type="text"
            name="image_url"
            placeholder="Image URL"
            value={formData.image_url}
            onChange={handleInput}
            required
          />
          <input
            className={styles.formInput}
            type="text"
            name="title"
            placeholder="Title"
            value={formData.title}
            onChange={handleInput}
            required
          />
          <select
            className={styles.formInput}
            name="category"
            value={formData.category}
            onChange={handleInput}
            required
          >
            {[
              "Face Care",
              "Moisturizers",
              "Serums",
              "Sunscreens",
              "Cleansers",
              "Acne Treatment",
              "Eye Care",
              "Exfoliators",
            ].map((cat, idx) => (
              <option key={idx} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <textarea
            className={styles.formTextarea}
            name="description"
            placeholder="Description"
            value={formData.description}
            onChange={handleInput}
            required
          />
          <button className={styles.submitBtn} type="submit">
            {editingId ? "Update" : "Add"} Blog
          </button>
        </form>
      )}

      <div className={styles.blogGrid}>
        {blogs.length === 0 ? (
          <p>No blogs found.</p>
        ) : (
          blogs.map((blog) => (
            <div className={styles.blogCard} key={blog.id}>
              {blog.image_url && (
                <img
                  className={styles.blogImage}
                  src={blog.image_url}
                  alt={blog.title}
                />
              )}
              <div className={styles.blogContent}>
                <h3>{blog.title}</h3>
                <p className={styles.category}>{blog.category}</p>
                <p>{blog.description}</p>
              </div>

              {role === "admin" ? (
                <div className={styles.iconOverlay}>
                  <FaEdit className={styles.icon} onClick={() => handleEdit(blog)} />
                  <FaTrash className={styles.icon} onClick={() => handleDelete(blog.id)} />
                  <div className={styles.adminLikeCount}>
                    ❤️ {likesData.counts[blog.id] || 0} Likes
                  </div>
                </div>
              ) : (
                <div className={styles.blogFooter}>
                  <div
                    className={`${styles.likeIcon} ${
                      likesData.likedIds.includes(blog.id) ? styles.liked : ""
                    }`}
                    onClick={() => handleLike(blog.id)}
                    title="Toggle Like"
                  >
                    <FaHeart />
                    <span className={styles.likeCount}>
                      {likesData.counts[blog.id] || 0}
                    </span>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Blogs;




