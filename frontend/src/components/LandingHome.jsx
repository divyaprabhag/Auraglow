import React from 'react';
import styles from './LandingHome.module.css';
import { Link } from 'react-router-dom';
import Footer from './Footer';

const LandingHome = () => {
  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <h1>Welcome to AuraGlow</h1>
        <p>Discover your skin's true potential with science + nature.</p>
        <div className={styles.buttons}>
          <Link to="/signup" className={styles.button}>Get Started</Link>
          <Link to="/login" className={styles.button}>Explore</Link>
        </div>
      </section>

      {/* About Section */}
      <section className={styles.cardSection}>
        <h2>About AuraGlow</h2>
        <p>
          AuraGlow is a smart skincare platform designed to simplify your beauty
          routine. Using AI-powered skin analysis, AuraGlow provides suggestions
          tailored to your unique skin type and concerns, ensuring a more
          personalized approach to skincare.
        </p>
      </section>

      {/* Features Section */}
      <section className={styles.cardSection}>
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

export default LandingHome;




