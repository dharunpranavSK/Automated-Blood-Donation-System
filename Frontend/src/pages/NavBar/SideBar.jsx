import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom"; // ✅ import useNavigate
import {
  Menu,
  Home,
  CalendarCheck2,
  UserPlus,
  BarChart3,
  LogOut,
  User,
  FileText,
  Users,
} from "lucide-react";
import styles from "./Sidebar.module.css";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate(); // ✅ initialize navigate
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <Home size={18} /> },
    { name: "Profile", path: "/dashboard/profile", icon: <User size={18} /> },
    {
      name: "Blood Request",
      path: "/dashboard/blood-request",
      icon: <CalendarCheck2 size={18} />,
    },
    {
      name: "Donor Registration",
      path: "/dashboard/donor-registration",
      icon: <UserPlus size={18} />,
    },
    {
      name: "My Requests",
      path: "/dashboard/my-requests",
      icon: <FileText size={18} />, // new icon for My Requests
    },
    { name: "Eligible Donors", path: "/dashboard/eligible-donors", icon: <Users size={18} /> }, // ✅ new menu item
   /* {
      name: "Update Details",
      path: "/dashboard/update-data",
      icon: <BarChart3 size={18} />,
    },*/
  ];

  const handleLogout = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        credentials: "include", // important to send cookies/session
      });

      if (res.ok) {
        navigate("/login"); // ✅ redirect to login page
      } else {
        console.error("Logout failed");
      }
    } catch (err) {
      console.error("Error logging out:", err);
    }
  };

  return (
    <>
      {/* Hamburger button (always visible on mobile) */}
      <button className={styles.menuButton} onClick={() => setIsOpen(!isOpen)}>
        <Menu size={24} />
      </button>

      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : ""}`}>
        <ul className={styles.menu}>
          {menuItems.map((item) => (
            <li
              key={item.name}
              className={`${styles.menuItem} ${
                location.pathname === item.path ? styles.active : ""
              }`}
            >
              <Link to={item.path} onClick={() => setIsOpen(false)}>
                <span className={styles.icon}>{item.icon}</span>
                <span>{item.name}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className={styles.logout}>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <LogOut size={18} />
            <span>Sign-Out</span>
          </button>
        </div>
      </aside>

      {/* Overlay (closes sidebar on click) */}
      {isOpen && (
        <div className={styles.overlay} onClick={() => setIsOpen(false)} />
      )}
    </>
  );
};

export default Sidebar;
