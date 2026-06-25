import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { authServices } from "../api/authService";
import Swal from "sweetalert2";
import "./ForgotPassword.css"; // Reusing the same professional layout
import LeftLogo from "./logo1.png";
import RightLogo from "./logo2.png";

const ResetPassword = () => {
  const { token } = useParams(); // Grabs token from URL path
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      return Swal.fire({
        title: "Error",
        text: "Passwords do not match!",
        icon: "warning",
        confirmButtonColor: "#1a237e",
      });
    }

    setLoading(true);
    try {
      const data = await authServices.resetPassword(token, password);
      setLoading(false);

      Swal.fire({
        title: "Success!",
        text: "Your password has been updated successfully.",
        icon: "success",
        confirmButtonColor: "#1a237e",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => navigate("/")); // Redirect to login
    } catch (error) {
      setLoading(false);
      Swal.fire({
        title: "Invalid Link",
        text: error.message || "This reset link has expired or is invalid.",
        icon: "error",
        confirmButtonColor: "#1a237e",
      });
    }
  };

  return (
    <div className="page-wrapper">
      <header className="main-header">
        <img src={LeftLogo} alt="Logo" className="side-logo" />
        <div className="header-text-container">
          <h1 className="college-name">
            Sardar Patel College Of Engineering & Technology
          </h1>
        </div>
        <img src={RightLogo} alt="Logo" className="side-logo" />
      </header>

      <div className="main-content">
        <div className="login-box">
          <div className="box-title">
            <h3>Create New Password</h3>
          </div>
          <form onSubmit={handleReset}>
            <div className="field-group">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder=" "
              />
              <label>New Password *</label>
            </div>

            <div className="field-group">
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder=" "
              />
              <label>Confirm Password *</label>
            </div>

            <button type="submit" className="signin-btn" disabled={loading}>
              {loading ? "UPDATING..." : "UPDATE PASSWORD"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
