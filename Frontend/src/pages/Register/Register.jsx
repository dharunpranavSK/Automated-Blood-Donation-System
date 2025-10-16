import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import style from "./Register.module.css";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    dob: "",
    bloodGroup: "",
    location: "",
    native: "",
    willing: false,
    lastDonated: "",
    declaration: false,
  });

  const [message, setMessage] = useState("");
  const [step, setStep] = useState(1); // 1: enter mobile & OTP, 2: show rest of form
  const [otp, setOtp] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  // Send OTP to mobile
  const sendOtp = async () => {
    if (!formData.mobile) {
      setMessage("Please enter mobile number");
      return;
    }
     try {
      const res = await fetch("http://localhost:5000/generate_otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: formData.mobile, type:"register" }),
      });
      const data = await res.json();
      setMessage(data.message);
    } catch (err) {
      setMessage("Error sending OTP");
    }
  };

  // Verify OTP
  const verifyOtp = async () => {
    if (!otp) {
      setMessage("Please enter OTP");
      return;
    }
    
     
    try {
      const res = await fetch("http://localhost:5000/verify_otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile: formData.mobile, otp: otp, type:"register" }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("OTP verified successfully");
        setStep(2); // show the rest of the form
      } else {
        setMessage(data.message);
      }
    } catch (err) {
      setMessage("Error verifying OTP");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.willing && !formData.declaration) {
      setMessage("You must agree to the declaration to donate blood.");
      return;
    }
    try {
      const response = await fetch("http://localhost:5000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData }),
      });
      const result = await response.json();
      if (response.ok) {
        navigate("/login");
      } else {
        setMessage(result.message || "Signup failed");
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    }
  };

  return (
    <div className={style.signupbody}>
      <form onSubmit={handleSubmit} className={style.signupform}>
        <h2>Register</h2>
        {message && <p style={{ color: "red" }}>{message}</p>}

        {/* Step 1: Mobile & OTP */}
        {step === 1 && (
          <>
            <label htmlFor="mobile">Mobile Number</label>
            <input
              id="mobile"
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              required
            />
            <button type="button" onClick={sendOtp}>
              Send OTP
            </button>

            <label htmlFor="otp">Enter OTP</label>
            <input
              id="otp"
              type="number"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />
            <button type="button" onClick={verifyOtp}>
              Verify OTP
            </button>
          </>
        )}

        {/* Step 2: Show rest of form after OTP verified */}
        {step === 2 && (
          <>
            {/* Name */}
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            {/* DOB */}
            <label htmlFor="dob">DOB</label>
            <input
              id="dob"
              type="date"
              name="dob"
              value={formData.dob}
              onChange={handleChange}
              required
            />

            {/* Blood Group */}
            <label htmlFor="bloodGroup">Blood Group</label>
            <input
              id="bloodGroup"
              type="text"
              name="bloodGroup"
              value={formData.bloodGroup}
              onChange={handleChange}
              required
            />

            {/* Location */}
            <label htmlFor="location">Current Location</label>
            <input
              id="location"
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
            />

            {/* Native */}
            <label htmlFor="native">Native Location</label>
            <input
              id="native"
              type="text"
              name="native"
              value={formData.native}
              onChange={handleChange}
              required
            />

            {/* Willing Checkbox */}
            <label className={style.checkboxLabel}>
              <input
                type="checkbox"
                name="willing"
                checked={formData.willing}
                onChange={handleChange}
              />
              Willing to Donate Blood at Emergency Situation
            </label>

            {/* Conditional fields */}
            {formData.willing && (
              <>
                <label htmlFor="lastDonated">Last Donation Date(if not donated in last, then select the date older than 3 months)</label>
                <input
                  id="lastDonated"
                  type="date"
                  name="lastDonated"
                  value={formData.lastDonated}
                  onChange={handleChange}
                  required
                />

                <label className={style.checkboxLabel}>
                  <input
                    type="checkbox"
                    name="declaration"
                    checked={formData.declaration}
                    onChange={handleChange}
                    required
                  />
                  <span>
                    I hereby declare that I am willing to donate blood in an
                    emergency situation
                  </span>
                </label>
              </>
            )}

            {/* Submit Button */}
            <button type="submit">Submit</button>
          </>
        )}

        {/* Login Option */}
        <p style={{ marginTop: "10px" }}>
          Already registered?{" "}
          <a href="/login" style={{ color: "#c62828", textDecoration: "none" }}>
            Login here
          </a>
        </p>
      </form>
    </div>
  );
};

export default Register;
