import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import styles from "./AdminProducts.module.css";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    type: "",
    purpose: "",
    link: "",
    rating: "",
    source: ""
  });
  const [editingId, setEditingId] = useState(null);
  const formRef = useRef(null);

  // ✅ Axios defaults for cookie auth
  axios.defaults.withCredentials = true;

  // ✅ Fetch products
  const fetchProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/products", {
        withCredentials: true
      });
      setProducts(res.data);
    } catch (err) {
      console.error("Error fetching products:", err);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // ✅ Handle input change
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // ✅ Add or Update Product
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, price: parseFloat(form.price) };

    try {
      if (editingId !== null) {
        // ✅ Update product
        await axios.put(
          `http://localhost:5000/api/products/${editingId}`,
          payload,
          { withCredentials: true }
        );
      } else {
        // ✅ Add product
        await axios.post("http://localhost:5000/api/products", payload, {
          withCredentials: true
        });
      }

      // Reset form
      setForm({
        name: "",
        description: "",
        price: "",
        image: "",
        type: "",
        purpose: "",
        link: "",
        rating: "",
        source: ""
      });
      setEditingId(null);
      fetchProducts();
    } catch (err) {
      console.error("Error saving product:", err);
    }
  };

  // ✅ Edit Product
  const handleEdit = (product, index) => {
    const productId = product.id || product._id || index;
    const { id, _id, ...rest } = product;
    setForm(rest);
    setEditingId(productId);

    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // ✅ Delete Product
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/products/${id}`, {
        withCredentials: true
      });
      fetchProducts();
    } catch (err) {
      console.error("Error deleting product:", err);
    }
  };

  return (
    <div className={styles.container}>
      <h2>Manage Products</h2>

      {/* Form */}
      <form ref={formRef} onSubmit={handleSubmit} className={styles.form}>
        <input
          type="text"
          name="name"
          placeholder="Product Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="image"
          placeholder="Image URL"
          value={form.image}
          onChange={handleChange}
        />

        {/* Extra fields */}
        <input
          type="text"
          name="type"
          placeholder="Type"
          value={form.type}
          onChange={handleChange}
        />
        <input
          type="text"
          name="purpose"
          placeholder="Purpose"
          value={form.purpose}
          onChange={handleChange}
        />
        <input
          type="text"
          name="link"
          placeholder="Product Link"
          value={form.link}
          onChange={handleChange}
        />
        <input
          type="text"
          name="rating"
          placeholder="Rating"
          value={form.rating}
          onChange={handleChange}
        />
        <input
          type="text"
          name="source"
          placeholder="Source"
          value={form.source}
          onChange={handleChange}
        />

        <button type="submit">
          {editingId !== null ? "Update Product" : "Add Product"}
        </button>
      </form>

      {/* Products List */}
      <div className={styles.list}>
        {products.map((p, index) => (
          <div key={p.id || p._id || index} className={styles.card}>
            <img src={p.image} alt={p.name || "Product"} />
            <h3>{p.name}</h3>
            <p>{p.description}</p>
            <p>
              <b>₹{p.price}</b>
            </p>
            <p>
              <small>
                {p.type} | {p.purpose}
              </small>
            </p>
            <p>
              <small>⭐ {p.rating}</small>
            </p>
            {p.link && (
              <p>
                <a href={p.link} target="_blank" rel="noreferrer">
                  Buy Product
                </a>
              </p>
            )}
            <p>
              <small>Source: {p.source}</small>
            </p>
            <div className={styles.actions}>
              <button onClick={() => handleEdit(p, index)}>Edit</button>
              <button onClick={() => handleDelete(p.id || p._id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminProducts;
