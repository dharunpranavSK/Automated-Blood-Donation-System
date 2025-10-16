import React, { useState, useEffect } from "react";
import style from "./BloodRequest.module.css";

export default function UpdateData() {


  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    dob: "",
    bloodGroup: "",
    current_location: "",
    native: "",
    last_donation_date: "",
    emergency_willingness: false,
  });

  // Load data if user already exists
  useEffect(() => {
    if (existingUser) {
      setFormData(existingUser);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Updated User Data:", formData);
    alert("Details updated successfully!");
    // TODO: send formData to backend via PUT / PATCH
  };

  return (
    <div className={style.formWrapper}>
      <form onSubmit={handleSubmit} className={style.requestform}>
        <h2>Update Your Details</h2>

        <label htmlFor="name">Full Name</label>
        <input
          id="name"
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />

        <label htmlFor="mobile">Mobile Number</label>
        <input
          id="mobile"
          type="tel"
          name="mobile"
          value={formData.mobile}
          onChange={handleChange}
          required
        />

        <label htmlFor="bloodGroup">Blood Group</label>
        <input
          id="bloodGroup"
          type="text"
          name="bloodGroup"
          value={formData.bloodGroup}
          onChange={handleChange}
        />

        <label htmlFor="last_donation_date">Last Donation Date</label>
        <input
          id="last_donation_date"
          type="date"
          name="last_donation_date"
          value={formData.last_donation_date}
          onChange={handleChange}
        />

        {/* Checkbox for emergency willingness */}
        <label className={style.checkboxLabel}>
          <input
            type="checkbox"
            name="emergency_willingness"
            checked={formData.emergency_willingness}
            onChange={handleChange}
          />
          <span>I am willing to donate blood in emergency situations</span>
        </label>

        {/* Submit Button */}
        <button type="submit" className={style.submitBtn}>
          Save Changes
        </button>
      </form>
    </div>
  );
}
