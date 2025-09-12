import React, { useEffect, useState } from "react";
import styles from "./Feedback.module.css";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaCheckCircle } from "react-icons/fa"; // ✅ blue tick icon

const Feedback = () => {
  const [role, setRole] = useState("");
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");
  const [feedbacks, setFeedbacks] = useState([]);

  // ✅ Custom blue toast with tick icon
  const showBlueToast = (msg) => {
    toast(
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <FaCheckCircle style={{ color: "#00bfff", fontSize: "1.5rem" }} />
        <span style={{ color: "#fff", fontWeight: "bold" }}>{msg}</span>
      </div>,
      {
        position: "top-center",
        autoClose: 2000,
        closeButton: false,
        hideProgressBar: true,
        style: {
          background: "#0f1b2b",
          border: "1px solid #00bfff",
          borderRadius: "8px",
        },
      }
    );
  };

  // ✅ Fetch role & user details (FIXED)
  useEffect(() => {
    const fetchAuth = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/check", {
          method: "GET",
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (data.loggedIn) {
            setRole((data.role || "").toLowerCase()); // ✅ Use role from response
            setUser({
              id: data.user?.id || null,
              name: data.user?.name || "",
              email: data.user?.email || "",
            });
          }
        }
      } catch (err) {
        console.log("Auth fetch failed", err);
      }
    };
    fetchAuth();
  }, []);

  // ✅ Fetch all feedbacks (Admin side)
  const fetchFeedbacks = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/feedbacks", {
        credentials: "include",
      });
      const data = await res.json();
      setFeedbacks(data);
    } catch (err) {
      console.log("Error fetching feedbacks:", err);
    }
  };

  useEffect(() => {
    if (role === "admin") {
      fetchFeedbacks();
    }
  }, [role]);

  // ✅ Submit feedback
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return showBlueToast("Please enter feedback");

    const payload = {
      user_id: user?.id || null,
      name: user?.name || "",
      email: user?.email || "",
      message: message.trim(),
    };

    console.log("📌 Submitting Feedback:", payload); // ✅ Debug user data

    const res = await fetch("http://localhost:5000/api/feedbacks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (data.success) {
      setMessage("");
      showBlueToast("Feedback submitted!");
      if (role === "admin") fetchFeedbacks(); // ✅ Refresh admin view
    } else {
      showBlueToast(data.error || "Failed to submit feedback");
    }
  };

  // ✅ Delete feedback (Admin side)
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this feedback?")) return;
    const res = await fetch(`http://localhost:5000/api/feedbacks/${id}`, {
      method: "DELETE",
      credentials: "include",
    });
    const data = await res.json();
    if (data.success) {
      setFeedbacks(feedbacks.filter((f) => f.id !== id));
      showBlueToast("Feedback deleted");
    }
  };

  return (
    <div className={styles.container}>
      <ToastContainer />

      {/* ✅ USER SIDE */}
      {role === "user" && (
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2>Give Your Feedback</h2>
          <textarea
            className={styles.textarea}
            placeholder="Write your feedback here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button className={styles.btn} type="submit">
            Submit
          </button>
        </form>
      )}

      {/* ✅ ADMIN SIDE */}
      {role === "admin" && (
        <div className={styles.adminPanel}>
          <h2>User Feedbacks</h2>
          {feedbacks.length === 0 && <p>No feedback yet</p>}
          {feedbacks.map((f) => (
            <div key={f.id} className={styles.feedbackCard}>
              <p>
                <strong>{f.name || "Anonymous"}</strong> ({f.email || "No email"})
              </p>
              <p>{f.message}</p>
              <button
                className={styles.deleteBtn}
                onClick={() => handleDelete(f.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Feedback;
