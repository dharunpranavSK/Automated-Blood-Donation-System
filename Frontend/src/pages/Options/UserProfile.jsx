import React from "react";
import { useOutletContext } from "react-router-dom";
import styles from "./UserProfile.module.css";

export default function UserProfile() {
  // Get user from outlet context
  const { user } = useOutletContext();

  if (!user) {
    return <p>Loading user info...</p>;
  }

  const donor = user.donor_details;

  return (
    <div className={styles.profileContainer}>
      <h1>User Profile</h1>
      <div className={styles.profileCard}>
        <div className={styles.row}>
          <strong>Name:</strong>
          <span>{user.name}</span>
        </div>
        <div className={styles.row}>
          <strong>Mobile:</strong>
          <span>{user.mobile}</span>
        </div>
        <div className={styles.row}>
          <strong>Date of Birth:</strong>
          <span>{user.dob}</span>
        </div>
        <div className={styles.row}>
          <strong>Blood Group:</strong>
          <span>{user.blood_group}</span>
        </div>
        <div className={styles.row}>
          <strong>Current Location:</strong>
          <span>{user.current_location}</span>
        </div>
        <div className={styles.row}>
          <strong>Native Place:</strong>
          <span>{user.native}</span>
        </div>
        <div className={styles.row}>
          <strong>Willing to Donate:</strong>
          <span>{user.willing_to_donate ? "Yes" : "No"}</span>
        </div>

        {/* Donor Details */} 
  {user.is_donor && user.donor_details && (
  <>
    <div>
      <strong>Last Donation:</strong> {user.donor_details.last_donation ?? "N/A"}
    </div>
    <div>
      <strong>Emergency Donation:</strong> {user.donor_details.emergency_donation ? "Yes" : "No"}
    </div>
  </>
)}

      </div>
    </div>
  );
}
