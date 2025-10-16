import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import style from "./Login.module.css";

export default function Login() {
  const navigate = useNavigate();

  // Form states
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");

  // Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!mobile) {
      setMessage("Please enter mobile number");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/generate_otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, type: "signin" }),
      });

      const result = await response.json();

      if (response.ok) {
        setOtpSent(true);
        setMessage("OTP sent successfully!");
      } else {
        setMessage(result.message || "Failed to send OTP");
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!otp) {
      setMessage("Please enter otp");
      return;
    }
    try {
      const response = await fetch("http://localhost:5000/verify_otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ mobile, otp, type: "signin" }),
      });

      const result = await response.json();

      if (response.ok) {
        setMessage("Login successful!");
        navigate("/dashboard"); // Redirect after login
      } else {
        setMessage(result.message || "Invalid OTP");
      }
    } catch (error) {
      setMessage(error.message || "Something went wrong");
    }
  };

  return (
    <div className={style.loginBody}>
      <div className={style.loginContainer}>
        <h2>Login</h2>

        {message && <p style={{ color: "red" }}>{message}</p>}

        <form className={style.loginform}>
          {/* Mobile Input */}
          <input
            type="tel"
            placeholder="Mobile"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            required
            disabled={otpSent} // disable after OTP sent
          />
          {!otpSent && (
            <button onClick={handleSendOtp} disabled={otpSent}>
              Generate OTP
            </button>
          )}

          {/* OTP Input */}
          {otpSent && (
            <>
              <input
                type="number"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
              <button onClick={handleVerifyOtp}>Login</button>
            </>
          )}

          {/* New user register option */}
          <p style={{ marginTop: "10px" }}>
            New user?{" "}
            <a
              href="/register"
              style={{ color: "#c62828", textDecoration: "none" }}
            >
              Register here
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
