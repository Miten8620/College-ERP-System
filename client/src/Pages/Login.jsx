//Miten

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./login.css";
import Swal from "sweetalert2";
import API from "../api/axiosConfig";
import LeftLogo from "./logo1.png";
import RightLogo from "./logo2.png";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRole = localStorage.getItem("role");

    if (token && userRole && token !== "undefined") {
      if (userRole === "faculty") {
        navigate("/faculty-dashboard", { replace: true });
      } else if (userRole === "student") {
        // navigate("/student-dashboard", { replace: true });
      } else if (userRole === "admin") {
        navigate("/admin-dashboard", { replace: true });
      }
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await API.post("/auth/login", {
        email: email.trim(),
        password: password.trim(),
      });

      if (response.data.success) {
        const { token, user } = response.data;

        // 1. CLEAR & SAVE ALL METADATA
        localStorage.clear();
        localStorage.setItem("token", token);
        localStorage.setItem("role", user.role.toLowerCase());
        localStorage.setItem("userName", user.full_name);
        localStorage.setItem("enrollment_no", user.enrollment_no);

        // We normalize to lowercase here so our Dashboard checks are bulletproof
        const status = user.profile_status
          ? user.profile_status.toLowerCase()
          : "new";
        localStorage.setItem("profileStatus", status);
        localStorage.setItem("facultyRemark", user.faculty_remarks || "");

        // 2. SHOW SUCCESS & NAVIGATE
        Swal.fire({
          title: "Success!",
          text: `Welcome, ${user.full_name}`,
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
        }).then(() => {
          const role = user.role.toLowerCase();

          if (role === "student") {
            // --- UNIFIED REDIRECT ---
            // All students go to the dashboard.
            // Your StudentDashboard.jsx logic handles the Setup form automatically.
            navigate("/student-dashboard", { replace: true });
          } else {
            // Faculty and Admin go to their respective homes
            navigate(`/${role}-dashboard`, { replace: true });
          }
        });
      }
    } catch (error) {
      setLoading(false);
      console.error("Login Failed:", error.response?.data || error.message);
      Swal.fire({
        title: "Login Denied",
        text: error.response?.data?.message || "Check credentials",
        icon: "error",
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
          <p className="thought-quote">
            "Education is the passport to the future."
          </p>
        </div>
        <img src={RightLogo} alt="Logo" className="side-logo" />
      </header>

      <div className="main-content">
        <div className="login-box">
          <div className="box-title">
            <h3>Login to Your Account</h3>
          </div>
          <form onSubmit={handleLogin}>
            <div className="field-group">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder=" "
                autoComplete="off"
              />
              <label>Email </label>
            </div>

            <div className="field-group">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder=" "
                autoComplete="new-password"
              />
              <label>Password </label>
              <div
                className="eye-icon-inside"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </div>

              {/* 2. Changed <a> to <Link> to prevent page refresh */}
              <Link
                to="/forgot-password"
                style={{ textDecoration: "none" }}
                className="forgot-link-bottom"
              >
                Forgot Password?
              </Link>
            </div>

            <button type="submit" className="signin-btn" disabled={loading}>
              {loading ? "AUTHENTICATING..." : "SIGN IN"}
            </button>
          </form>
        </div>
      </div>

      <footer className="main-footer">
        © 2026 Sardar Patel Education Campus | All Rights Reserved.
      </footer>
    </div>
  );
}

export default Login;
