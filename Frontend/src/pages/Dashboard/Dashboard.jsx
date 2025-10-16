import React, { useState, useEffect } from "react";

import { Outlet } from "react-router-dom";  // 👈 import Outlet
import style from "./Dashboard.module.css";
import Sidebar from "../NavBar/SideBar";  
import Navbar from "../NavBar/NavBar";
import { useNavigate } from "react-router-dom";

function Dashboard() {
const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/dashboard", {
          method: "GET",
          credentials: "include", // important for Flask session cookie
        });

        if (res.status === 401) {
          // not logged in → redirect to login
          navigate("/login");
          return;
        }

        const data = await res.json();
        setUser({
          id: data.user.id,
          name: data.user.name,
          mobile: data.user.mobile,          // match backend
          dob: data.user.dob,
          blood_group: data.user.blood_group,
          current_location: data.user.current_location,
          native: data.user.native,
          willing_to_donate: data.user.willing_to_donate
        }); 
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };

    fetchUser();
  }, [navigate]);

  if (!user) {
    return <p>Loading...</p>; // loader until user is fetched
  }

  return (
    <div className={style.mainLayout}>
      <Sidebar /> {/* left sidebar */}
      
      <div className={style.rightContainer}>
        <Navbar user={user} /> 

        <div className={style.dashboardContainer}>
          {/* Nested routes render here */}
          <Outlet context={{ user }} />
        </div>
      </div>
    </div>
  );
}


export default Dashboard;
