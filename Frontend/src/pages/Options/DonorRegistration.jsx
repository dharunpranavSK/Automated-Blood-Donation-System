import React, { useState } from "react";
import style from "./BloodRequest.module.css";

export default function DonorRegistration() {
  const [formData, setFormData] = useState({
    mobile: "",
    lastDonated: "",
    declaration: false, // new checkbox
  });
  const [message, setMessage] = useState("");
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:5000/donor-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData }),
      });
      const result = await response.json();
      setMessage(result.message || "Something went wrong"); // ✅ show backend message
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    }
  };

  return (
    <div className={style.formWrapper}>
      <form onSubmit={handleSubmit} className={style.requestform}>
        <h2>Donor Registration</h2>

        <label htmlFor="mobile">Mobile Number</label>
        <input
          id="mobile"
          type="tel"
          name="mobile"
          value={formData.mobile}
          onChange={handleChange}
          required
        />

        <label htmlFor="lastDonated">Last Donation Date(if not donated in last, then select the date older than 3 months)</label>
        <input
          id="lastDonated"
          type="date"
          name="lastDonated"
          value={formData.lastDonated}
          onChange={handleChange}
          required
        />

        {/* Checkbox for emergency willingness */}
        <label className={style.checkboxLabel}>
          <input
            type="checkbox"
            name="declaration"
            checked={formData.declaration}
            onChange={handleChange}
            required
          />
          <span>I am willing to donate blood in emergency situations</span>
        </label>

        {/* Submit Button */}
        <button type="submit" className={style.submitBtn}>
          Register
        </button>
        <p style={{ color: message.includes("Success") ? "green" : "red" }}>
          {message}
        </p>
      </form>
    </div>
  );
}
