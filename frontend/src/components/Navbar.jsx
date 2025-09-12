import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "./Navbar.module.css";

const Navbar = ({ isLoggedIn, setIsLoggedIn }) => {
const navigate = useNavigate();
const [role, setRole] = useState("");

// ✅ Fetch role from backend (cookie-based)
useEffect(() => {
  const fetchRole = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/auth/check", {
        method: "GET",
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();
        if (data.loggedIn) {
          // ✅ Handles both {role: "admin"} and {user: {role: "admin"}}
          setRole((data.role || data.user?.role || "").toLowerCase());
        } else {
          setRole("");
        }
      } else {
        setRole("");
      }
    } catch (err) {
      setRole("");
    }
  };

  if (isLoggedIn) fetchRole();
}, [isLoggedIn]);

const handleLogout = async () => {
  try {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
  } catch (err) {
    console.log("Logout error:", err);
  }

  setIsLoggedIn(false);
  setRole("");
  navigate("/login");
};

return (
  <nav className={styles.navbar}>
    <div className={styles.title}>AuraGlow</div>

    <div className={styles.links}>
      <Link to="/" className={styles.link}>Home</Link>

      {/* ✅ Admin-specific links */}
      {isLoggedIn && role === "admin" && (
        <>
          <Link to="/blogs" className={styles.link}>Blogs</Link>
          <Link to="/admin/users" className={styles.link}>Users</Link>
          <Link to="/admin/products" className={styles.link}>Products</Link>
          <Link to="/admin/skin-results" className={styles.link}>Skin Results</Link>
          {/* <Link to="/feedbacks" className={styles.link}>Feedbacks</Link> */}
          <Link to="/feedback" className={styles.link}>Feedbacks</Link>

        </>
      )}

      {/* ✅ User-specific links */}
      {isLoggedIn && role === "user" && (
        <>
          <Link to="/blogs" className={styles.link}>Blogs</Link>
          <Link to="/products" className={styles.link}>Products</Link>
          <Link to="/feedback" className={styles.link}>Feedback</Link>
        </>
      )}

      {/* ✅ Show login/signup if not logged in */}
      {!isLoggedIn ? (
        <>
          <Link to="/login" className={styles.link}>Login</Link>
          <Link to="/signup" className={styles.link}>Signup</Link>
        </>
      ) : (
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      )}
    </div>
  </nav>
);
};

export default Navbar;
