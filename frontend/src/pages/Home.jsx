import React, { useEffect, useState } from "react";
import LandingHome from "../components/LandingHome";
import UserHome from "../components/UserHome";
import AdminHome from "../components/AdminHome";

const Home = () => {
  const [role, setRole] = useState(null); // 'user', 'admin', or null

  useEffect(() => {
    const checkRole = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/auth/check", {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        if (res.ok && data.loggedIn) {
          setRole(data.role); // 'user' or 'admin'
        } else {
          setRole(null); // not logged in
        }
      } catch (err) {
        setRole(null);
      }
    };

    checkRole();
  }, []);

  if (role === "admin") return <AdminHome />;
  if (role === "user") return <UserHome />;
  return <LandingHome />;
};

export default Home;
