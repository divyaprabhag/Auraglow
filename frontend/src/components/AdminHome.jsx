import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './AdminHome.module.css';
import useAuth from '../hooks/useAuth';

const AdminHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats, setStats] = useState({
    users: 0,
    products: 0,
    skinTests: 0,
    feedbacks: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/admin/counts", {
          method: "GET",
          credentials: "include",
        });

        if (res.ok) {
          const result = await res.json();
          const data = result.data || {};

          setStats({
            users: data.userCount || 0,
            products: data.productCount || 0,
            skinTests: data.skinTestCount || 0,
            feedbacks: data.feedbackCount || 0,
          });
        } else {
          console.error("Failed to fetch stats");
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className={styles.adminContainer}>
      <aside className={styles.sidebar}>
        <h2>AuraGlow</h2>
        <h3>Admin Panel</h3>
        <ul>
          <li onClick={() => navigate('/blogs')}>Manage Blogs</li>
          <li onClick={() => navigate('/admin/users')}>Manage Users</li>
          <li onClick={() => navigate('/admin/products')}>Manage Products</li>
          <li onClick={() => navigate('/admin/skin-results')}>Skin Results</li>
          <li onClick={() => navigate('/feedback')}>View Feedbacks</li>
        </ul>
      </aside>

      <main className={styles.mainContent}>
        <div className={styles.header}>
          <h1>Welcome, Admin 👋</h1>
          <p>
            You're logged in as <strong>{user?.email || '...'}</strong>. Manage your portal efficiently.
          </p>
        </div>

        <section className={styles.stats}>
          <div className={styles.statBox}>
            Total Users<br />
            <span>{stats.users}</span>
          </div>
          <div className={styles.statBox}>
            Total Products<br />
            <span>{stats.products}</span>
          </div>
          <div className={styles.statBox}>
            Skin Tests<br />
            <span>{stats.skinTests}</span>
          </div>
          <div className={styles.statBox}>
            Feedbacks<br />
            <span>{stats.feedbacks}</span>
          </div>
        </section>

        <section className={styles.cardGroup}>
          <div className={styles.card} onClick={() => navigate('/blogs')}>
            <h3>Manage Blogs</h3>
            <p>Create, edit or remove blog posts</p>
          </div>
          <div className={styles.card} onClick={() => navigate('/admin/users')}>
            <h3>Manage Users</h3>
            <p>View, edit, or remove users</p>
          </div>
          <div className={styles.card} onClick={() => navigate('/admin/products')}>
            <h3>Manage Products</h3>
            <p>Control product inventory</p>
          </div>
          <div className={styles.card} onClick={() => navigate('/admin/skin-results')}>
            <h3>Skin Results</h3>
            <p>Analyze customer skin data</p>
          </div>
          <div className={styles.card} onClick={() => navigate('/feedback')}>
            <h3>View Feedbacks</h3>
            <p>Read user feedback and suggestions</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminHome;
