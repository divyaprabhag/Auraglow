import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";   // ✅ Import cookies
import styles from "./SkinResults.module.css";

const SkinResults = () => {
  const [results, setResults] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const token = Cookies.get("token");   // ✅ Get token from cookies

  const fetchResults = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/skin/results", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,    // ✅ Include cookies in requests
      });
      if (res.data.success) {
        setResults(res.data.data);
      }
    } catch (err) {
      console.error("❌ Fetch error:", err.message);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const handleEdit = (row) => {
    setEditingId(row.id || row.skin_id);
    setEditForm({ ...row });
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleSave = async (id) => {
    try {
      await axios.put(
        `http://localhost:5000/api/skin/results/${id}`,
        editForm,
        {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        }
      );
      setEditingId(null);
      fetchResults();
    } catch (err) {
      console.error("❌ Update error:", err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this entry?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/skin/results/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });
      fetchResults();
    } catch (err) {
      console.error("❌ Delete error:", err.message);
    }
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.heading}>User Skin Analysis Results</h2>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>User Name</th>
              <th>Age</th>
              <th>Skin Type</th>
              <th>Concerns</th>
              <th>Sun Exposure</th>
              <th>Water Intake</th>
              <th>Sleep Hours</th>
              <th>Sunscreen</th>
              <th>Location</th>
              <th>Allergies</th>
              <th>Routine</th>
              <th>Stress Level</th>
              <th>Extra Note</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
              <tr>
                <td colSpan="14" style={{ textAlign: "center", padding: "1rem" }}>
                  No skin analysis data found.
                </td>
              </tr>
            ) : (
              results.map((row) => (
                <tr key={row.id || row.skin_id}>
                  <td>{row.user_name || "Unknown"}</td>
                  {editingId === (row.id || row.skin_id) ? (
                    <>
                      <td><input className={styles.input} name="age" value={editForm.age} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="skin_type" value={editForm.skin_type} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="concerns" value={editForm.concerns} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="sun_exposure" value={editForm.sun_exposure} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="water_intake" value={editForm.water_intake} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="sleep_hours" value={editForm.sleep_hours} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="sunscreen" value={editForm.sunscreen} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="location" value={editForm.location} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="allergies" value={editForm.allergies} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="routine" value={editForm.routine} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="stress_level" value={editForm.stress_level} onChange={handleChange} /></td>
                      <td><input className={styles.input} name="extra_note" value={editForm.extra_note} onChange={handleChange} /></td>
                      <td className={styles.actions}>
                        <button className={styles.saveBtn} onClick={() => handleSave(row.id || row.skin_id)}>Save</button>
                        <button className={styles.cancelBtn} onClick={handleCancel}>Cancel</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td>{row.age}</td>
                      <td>{row.skin_type}</td>
                      <td>{row.concerns}</td>
                      <td>{row.sun_exposure}</td>
                      <td>{row.water_intake}</td>
                      <td>{row.sleep_hours}</td>
                      <td>{row.sunscreen}</td>
                      <td>{row.location}</td>
                      <td>{row.allergies}</td>
                      <td>{row.routine}</td>
                      <td>{row.stress_level}</td>
                      <td>{row.extra_note}</td>
                      <td className={styles.actions}>
                        <button className={styles.editBtn} onClick={() => handleEdit(row)}>Edit</button>
                        <button className={styles.deleteBtn} onClick={() => handleDelete(row.id || row.skin_id)}>Delete</button>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SkinResults;
