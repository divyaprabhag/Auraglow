import React, { useState } from 'react';
import SkinForm from '../components/SkinForm';

const Products = () => {
  const [showForm, setShowForm] = useState(false);

  return (
    <div style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Our Skincare Picks</h1>
        <button
          style={{
            padding: '0.6rem 1.2rem',
            backgroundColor: '#3399ff',
            color: 'white',
            border: 'none',
            borderRadius: '10px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
          onClick={() => setShowForm(true)}
        >
          Fill Skin Details
        </button>
      </div>

      {/* Product section placeholder */}
      <div style={{ marginTop: '2rem', textAlign: 'center', color: '#666' }}>
        <p>Products will be shown here based on your skin analysis...</p>
      </div>

      {/* Modal Form */}
      {showForm && <SkinForm closeForm={() => setShowForm(false)} />}
    </div>
  );
};

export default Products;
