import React from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Verify from "./pages/Verify";
import Admin from "./pages/Admin";
import Products from "./pages/Products";
import Blog from "./pages/Blog";
import AdminUsers from "./pages/AdminUsers";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminProducts from "./pages/AdminProducts";
import SkinResults from "./pages/SkinResults";
import useAuth from "./hooks/useAuth";
import Feedback from "./pages/Feedback";

const App = () => {
  const { isLoggedIn, setIsLoggedIn, loading } = useAuth();

  if (loading) return <div>Loading...</div>; // ✅ prevent flicker

  return (
    <>
      <Navbar isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify" element={<Verify />} />

        {/* ✅ Protected user routes */}
        <Route path="/blogs" element={<ProtectedRoute><Blog /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />

        {/* ✅ Admin routes are also wrapped in ProtectedRoute */}
        <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute><AdminProducts /></ProtectedRoute>} />
        <Route path="/admin/skin-results" element={<ProtectedRoute><SkinResults /></ProtectedRoute>} />
        <Route path="/feedback" element={<ProtectedRoute><Feedback /></ProtectedRoute>} />


      </Routes>
    </>
  );
};

export default App;
