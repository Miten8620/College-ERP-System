import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { authServices } from "../api/authService";
import Swal from "sweetalert2";
import "./ForgotPassword.css";
import LeftLogo from "./logo1.png";
import RightLogo from "./logo2.png";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await authServices.forgotPassword(email);

      setLoading(false);
      // Professional Success Popup
      Swal.fire({
        title: "Mail Sent!",
        text: "Please check your inbox for the reset link.",
        icon: "success",
        confirmButtonColor: "#1a237e",
        confirmButtonText: "Back to Login",
      }).then(() => {
        navigate("/"); // Redirect to login after they click OK
      });
    } catch (error) {
      setLoading(false);
      // Professional Error Popup
      Swal.fire({
        title: "Error",
        text: error.message || "User not found or server error",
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
            <h3>Reset Your Password</h3>
          </div>
          <p className="forgot-instruction">
            Enter your registered email and we'll send you a secure link to
            reset your account password.
          </p>
          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder=" "
                autoComplete="off"
              />
              <label>Registered Email </label>
            </div>

            <button type="submit" className="signin-btn" disabled={loading}>
              {loading ? "SENDING..." : "SEND RESET LINK"}
            </button>

            <div style={{ textAlign: "center", marginTop: "15px" }}>
              <Link
                to="/"
                className="forgot-link-bottom"
                style={{ position: "static" }}
              >
                Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
