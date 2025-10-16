import React from "react";

import { Bell, User } from "lucide-react"; // import User icon
import styles from "./Navbar.module.css";

export default function Navbar({ user }) {
  return (
    <header className={styles.navbar}>
      <div className={styles.right}>
        <div className={styles.avatar}>
          {/* <img
            src="https://i.pravatar.cc/40" // replace with actual user profile image
            alt="Profile"
          />*/}
          <User size={40} />
        </div>
        <div className={styles.userInfo}>
          <span className={styles.username}>{user.name}</span>
        </div>
      </div>
    </header>
  );
}
