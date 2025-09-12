import React, { useState } from 'react';
import styles from './SkinForm.module.css';
import axios from 'axios';

const SkinForm = ({ closeForm }) => {
  const [form, setForm] = useState({
    age: '',
    skinType: '',
    concerns: '',
    sunExposure: '',
    waterIntake: '',
    sleepHours: '',
    sunscreen: '',
    location: '',
    allergies: '',
    routine: '',
    stressLevel: '',
    extraNote: '',
  });

  const [errors, setErrors] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    const errs = {};
    if (!form.age) errs.age = 'Age is required';
    if (!form.skinType) errs.skinType = 'Skin type is required';
    if (!form.concerns) errs.concerns = 'Please enter at least one concern';
    if (!form.sunExposure) errs.sunExposure = 'Sun exposure is required';
    if (!form.waterIntake) errs.waterIntake = 'Water intake is required';
    if (!form.sleepHours) errs.sleepHours = 'Sleep hours are required';
    if (!form.sunscreen) errs.sunscreen = 'Sunscreen usage is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:5000/api/skin/analyze',
        form,
        { withCredentials: true }   // ✅ Send cookies
      );

      if (response.data.success) {
        setRecommendations(response.data.recommendations);
        setSubmitted(true);
      } else {
        alert('Something went wrong with analysis');
      }
    } catch (err) {
      console.error('❌ Submission error:', err.response?.data || err);
      alert('Submission failed. Please try again.');
    }
  };

  const handleProductClick = async (product) => {
    try {
      await axios.post(
        'http://localhost:5000/api/skin/track-click',
        { productName: product.name },
        { withCredentials: true }   // ✅ Send cookies
      );

      const res = await axios.post(
        'http://localhost:5000/api/skin/similar',
        { productName: product.name },
        { withCredentials: true }   // ✅ Send cookies
      );

      if (res.data.success) {
        setSimilarProducts(res.data.similar);
      }
    } catch (err) {
      console.error('Error fetching similar products:', err.message);
    }
  };

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modal}>
        {!submitted ? (
          <>
            <h2>Skin Analysis Form</h2>
            <form onSubmit={handleSubmit}>
              <label>Age<span>*</span>
                <input name="age" value={form.age} onChange={handleChange} />
                {errors.age && <p className={styles.error}>{errors.age}</p>}
              </label>
              <label>Skin Type<span>*</span>
                <select name="skinType" value={form.skinType} onChange={handleChange}>
                  <option value="">-- Select --</option>
                  <option value="Oily">Oily</option>
                  <option value="Dry">Dry</option>
                  <option value="Combination">Combination</option>
                  <option value="Sensitive">Sensitive</option>
                </select>
                {errors.skinType && <p className={styles.error}>{errors.skinType}</p>}
              </label>
              <label>Skin Concerns<span>*</span>
                <input name="concerns" placeholder="e.g., acne, dullness" value={form.concerns} onChange={handleChange} />
                {errors.concerns && <p className={styles.error}>{errors.concerns}</p>}
              </label>
              <label>Sun Exposure<span>*</span>
                <select name="sunExposure" value={form.sunExposure} onChange={handleChange}>
                  <option value="">-- Select --</option>
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                </select>
                {errors.sunExposure && <p className={styles.error}>{errors.sunExposure}</p>}
              </label>
              <label>Water Intake per Day (liters)<span>*</span>
                <select name="waterIntake" value={form.waterIntake} onChange={handleChange}>
                  <option value="">-- Select --</option>
                  <option value="<1">Less than 1L</option>
                  <option value="1-2">1L – 2L</option>
                  <option value="2+">More than 2L</option>
                </select>
                {errors.waterIntake && <p className={styles.error}>{errors.waterIntake}</p>}
              </label>
              <label>Sleep Hours per Night<span>*</span>
                <input type="number" name="sleepHours" value={form.sleepHours} onChange={handleChange} min="0" max="12" />
                {errors.sleepHours && <p className={styles.error}>{errors.sleepHours}</p>}
              </label>
              <label>Do you use sunscreen regularly?<span>*</span>
                <select name="sunscreen" value={form.sunscreen} onChange={handleChange}>
                  <option value="">-- Select --</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                  <option value="Sometimes">Sometimes</option>
                </select>
                {errors.sunscreen && <p className={styles.error}>{errors.sunscreen}</p>}
              </label>
              <label>Location(optional)
                <input name="location" value={form.location} onChange={handleChange} />
              </label>
              <label>Allergies / Skin Conditions
                <input name="allergies" value={form.allergies} onChange={handleChange} />
              </label>
              <label>Skincare Routine
                <textarea name="routine" placeholder="e.g., Cleanser, Serum" value={form.routine} onChange={handleChange} />
              </label>
              <label>Stress Level
                <select name="stressLevel" value={form.stressLevel} onChange={handleChange}>
                  <option value="">-- Select --</option>
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                </select>
              </label>
              <label>Extra Notes(optional)
                <textarea name="extraNote" placeholder="Write anything..." value={form.extraNote} onChange={handleChange} />
              </label>
              <div className={styles.buttonGroup}>
                <button type="submit">Analyze</button>
                <button type="button" onClick={closeForm}>Cancel</button>
              </div>
            </form>
          </>
        ) : (
          <>
            <h3>AI Product Recommendations</h3>
            <div className={styles.results}>
              {recommendations.map((item, i) => (
                <div key={i} className={styles.card} onClick={() => handleProductClick(item)}>
                  {item.image && <img src={item.image} alt={item.name} className={styles.productImage} />}
                  <h4>{item.name}</h4>
                  <p><strong>Type:</strong> {item.type}</p>
                  <p><strong>Why:</strong> {item.reason}</p>
                  <p><strong>Rating:</strong> {'★'.repeat(Math.floor(item.rating))} {item.rating}</p>
                  <p><strong>Price:</strong> ₹{item.price}</p>
                  <p><strong>Source:</strong> {item.source}</p>
                  <a href={item.link} target="_blank" rel="noopener noreferrer">Buy Now</a>
                </div>
              ))}
            </div>
            {similarProducts.length > 0 && (
              <div className={styles.results}>
                <h3>Similar Products</h3>
                {similarProducts.map((item, i) => (
                  <div key={i} className={styles.card}>
                    {item.image && <img src={item.image} alt={item.name} className={styles.productImage} />}
                    <h4>{item.name}</h4>
                    <p><strong>Source:</strong> {item.source}</p>
                    <p><strong>Price:</strong> ₹{item.price}</p>
                    <p><strong>Rating:</strong> {'★'.repeat(Math.floor(item.rating))} {item.rating}</p>
                    <a href={item.link} target="_blank" rel="noopener noreferrer">Buy Now</a>
                  </div>
                ))}
              </div>
            )}
            <button className={styles.closeButton} onClick={closeForm}>Close</button>
          </>
        )}
      </div>
    </div>
  );
};

export default SkinForm;

