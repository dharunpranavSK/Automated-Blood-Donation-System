import React, { useState } from "react";
import style from "./BloodRequest.module.css";
import { useOutletContext } from "react-router-dom";

export default function BloodRequest() {
  const { user } = useOutletContext();
  const [formData, setFormData] = useState({
    mobile: "",
    patient_name: "",
    attender_name: "",
    bloodGroup: "",
    units: "",
    hospital_name: "",
    hospital_location: "",
    required_date: "",
    declaration: false, // declaration checkbox only
  });
  const [message, setMessage] = useState(""); // Add this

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
      const response = await fetch("http://localhost:5000/request-blood", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, user_id: user.id,         // add user ID
        user_mobile: user.mobile}),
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
        <h2>Request Blood</h2>

        <label htmlFor="mobile">Mobile Number</label>
        <input
          id="mobile"
          type="tel"
          name="mobile"
          value={formData.mobile}
          onChange={handleChange}
          required
        />

        <label htmlFor="patient_name">Patient Name</label>
        <input
          id="patient_name"
          type="text"
          name="patient_name"
          value={formData.patient_name}
          onChange={handleChange}
          required
        />

        <label htmlFor="attender_name">Attender Name</label>
        <input
          id="attender_name"
          type="text"
          name="attender_name"
          value={formData.attender_name}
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
          required
        />

        <label htmlFor="units">Number of Units Required</label>
        <input
          id="units"
          type="text"
          name="units"
          value={formData.units}
          onChange={handleChange}
          required
        />

        <label htmlFor="hospital_name">Hospital Name</label>
        <input
          id="hospital_name"
          type="text"
          name="hospital_name"
          value={formData.hospital_name}
          onChange={handleChange}
          required
        />

        <label htmlFor="hospital_location">Hospital Location</label>
        <input
          id="hospital_location"
          type="text"
          name="hospital_location"
          value={formData.hospital_location}
          onChange={handleChange}
          required
        />

        <label htmlFor="required_date">Blood Required Date</label>
        <input
          id="required_date"
          type="date"
          name="required_date"
          value={formData.required_date}
          onChange={handleChange}
          required
        />

        {/* Declaration Checkbox */}
        <label className={style.checkboxLabel}>
          <input
            type="checkbox"
            name="declaration"
            checked={formData.declaration}
            onChange={handleChange}
            required
          />
          <span>
            I hereby declare that the details are true, to the best of my
            knowledge
          </span>
        </label>

        {/* Submit Button */}
        <button type="submit" className={style.submitBtn}>
          Submit
        </button>
        <p style={{ color: message.includes("Success") ? "green" : "red" }}>
          {message}
        </p>
      </form>
    </div>
  );
}
