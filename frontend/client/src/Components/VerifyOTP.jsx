import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const VerifyOTP = () => {
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const email = localStorage.getItem("email");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/verify-otp", {
        email,
        otp,
      });
      setMsg(res.data.message);
      navigate("/home");
    } catch (err) {
      setMsg(err.response?.data?.message || "Invalid OTP");
    }
  };

  return (
    <div className="container-fluid vw-100 vh-100 d-flex justify-content-center align-items-center bg-light">

    <div className=" card shadow p-4 ">
      <h3>Verify OTP</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">

        <input
          type="text"
          className="form-control"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
        />
          </div>
        <button className="btn btn-success w-100" type="submit">Verify</button>
      </form>
      {msg && <p className="text-center text-muted mt-3">{msg}</p>}
    </div>
          </div>
  );
};

export default VerifyOTP;
