import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './UserHome.module.css';
import Footer from './Footer';
import useAuth from '../hooks/useAuth'; // ✅ custom hook for auth context

const UserHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // ✅ Get user from context

  return (
    <div className={styles.userContainer}>
      <h1>Welcome Back, {user?.name || 'User'}! 👋</h1>
      <p className={styles.tagline}>Glow from within – Let’s understand your skin better!</p>

      {/* Card Navigation */}
      <div className={styles.cardGrid}>
        <div className={styles.card} onClick={() => navigate('/products')}>
          <h3>🧴 Skin Analysis</h3>
          <p>Analyze your skin and get personalized product recommendations.</p>
        </div>
        <div className={styles.card} onClick={() => navigate('/blogs')}>
          <h3>📝 Skincare Blogs</h3>
          <p>Read expert skincare tips and the latest trends in beauty.</p>
        </div>
        <div className={styles.card} onClick={() => navigate('/feedback')}>
          <h3>💬 Feedback</h3>
          <p>We’d love to hear from you! Share your experience with AuraGlow.</p>
        </div>
      </div>

      <button className={styles.analyzeBtn} onClick={() => navigate('/products')}>
        Start Skin Analysis
      </button>

      {/* About Section */}
      <section className={styles.aboutSection}>
        <div className={styles.aboutCard}>
          <h2>About AuraGlow</h2>
          <p>
            AuraGlow is a smart skincare platform designed to simplify your beauty
            routine. Using AI-powered skin analysis, AuraGlow provides suggestions
            tailored to your unique skin type and concerns, ensuring a more
            personalized approach to skincare.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.featuresSection}>
        <h2>Why Choose AuraGlow?</h2>
        <div className={styles.featuresContainer}>
          <div className={styles.featureCard}>
            <h3>🌸 AI-Powered Recommendations</h3>
            <p>
              Our system generates personalized suggestions along with clear reasons
              why each option suits your skin needs.
            </p>
          </div>
          <div className={styles.featureCard}>
            <h3>🔒 Smart & Reliable</h3>
            <p>
              Built with a secure system that keeps your skin profile private while
              delivering accurate insights every time.
            </p>
          </div>
          <div className={styles.featureCard}>
            <h3>🚀 Guided Skincare</h3>
            <p>
              Each recommendation comes with AI-generated insights on how it benefits
              your skin, helping you make confident choices.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default UserHome;
