//AdminUsers.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import styles from "./AdminUsers.module.css";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", role_id: "" });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/check", {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        const role = (data.role || data.user?.role || "").toLowerCase();
        if (!res.ok || !data.loggedIn || role !== "admin") {
          navigate("/");
        }
      } catch {
        navigate("/");
      }
    };
    checkAdmin();
  }, [navigate]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/admin/users", {
        withCredentials: true,
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err.message);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/admin/users/${editingId}`,
          form,
          { withCredentials: true }
        );
      } else {
        await axios.post("http://localhost:5000/api/admin/users", form, {
          withCredentials: true,
        });
      }
      setForm({ name: "", email: "", role_id: "" });
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      console.error("Error submitting form:", err.message);
    }
  };

  const handleEdit = (user) => {
    setForm({
      name: user.name,
      email: user.email,
      role_id: user.role_id.toString(),
    });
    setEditingId(user.id);
  };

  const handleDelete = async (id, role_id) => {
    if (!window.confirm(`Delete this ${role_id === 2 ? "admin" : "user"}?`))
      return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${id}`, {
        withCredentials: true,
      });
      fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err.message);
    }
  };

  return (
    <div className={styles.userContainer}>
      <h2 className={styles.header}>User Management</h2>

      {/* ✅ User Form */}
      <form onSubmit={handleSubmit} className={styles.userForm}>
        <input
          type="text"
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
        />
        <select
          name="role_id"
          value={form.role_id}
          onChange={handleChange}
          required
        >
          <option value="">Select Role</option>
          <option value="1">User</option>
          <option value="2">Admin</option>
        </select>

        <div className={styles.formButtons}>
          <button type="submit" className={styles.submitBtn}>
            {editingId ? "Update User" : "Add User"}
          </button>
          {editingId && (
            <button
              type="button"
              className={styles.cancelBtn}
              onClick={() => {
                setForm({ name: "", email: "", role_id: "" });
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* ✅ User Table */}
      <table className={styles.userTable}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role ID</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role_id}</td>
              <td className={styles.tableActions}>
                <button
                  className={styles.editBtn}
                  onClick={() => handleEdit(u)}
                >
                  Edit
                </button>
                <button
                  className={styles.deleteBtn}
                  onClick={() => handleDelete(u.id, u.role_id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AdminUsers;
