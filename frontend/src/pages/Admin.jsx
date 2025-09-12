import React from "react";

const Admin = () => {
  const role = localStorage.getItem("role");

  if (role !== "admin") {
    return <h2>Access Denied</h2>;
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Welcome to Admin Panel</h1>
      <p>Here you can add blogs and products.</p>
      {/* Add form buttons here later */}
    </div>
  );
};

export default Admin;
