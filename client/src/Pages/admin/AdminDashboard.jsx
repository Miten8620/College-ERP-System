import React, { useState, useEffect, useRef } from "react";
import {
  NavLink,
  Routes,
  Route,
  useNavigate,
  Navigate,
} from "react-router-dom";
import Swal from "sweetalert2";
import {
  FaUsers,
  FaUserTie,
  FaBuilding,
  FaWallet,
  FaBullhorn,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaShieldAlt,
  FaChartLine,
  FaFileInvoiceDollar,
  FaEnvelopeOpenText,
} from "react-icons/fa";
import "./AdminDashboard.css";

import Adminoverview from "./components/Adminoverview";
import Usermanagement from "./components/Usermanagement";
import BudgetManager from "./components/BudgetManager";
import Academicmanager from "./components/Academicmanager";
import GlobalNotices from "./components/GlobalNotices";
import FeeManager from "./components/FeeManager";
import AdminLeaveReview from "../admin/components/AdminLeaveReview";

function AdminDashboard() {
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth > 992);
  const [adminName, setAdminName] = useState("Admin");
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  // 1. FIXED: Corrected 'nill' to 'null'
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const handleNavClick = () => {
    if (window.innerWidth <= 992) setSidebarOpen(false);
  };

  useEffect(() => {
    const savedName = localStorage.getItem("userName");
    if (savedName) setAdminName(savedName);

    const handleResize = () => {
      if (window.innerWidth > 992) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // 2. FIXED: Corrected the variable names inside the click-outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If the dropdown is open AND the click was NOT inside the dropdownRef...
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileMenu(false); // Changed from setIsOpen to setShowProfileMenu
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  const handleLogout = () => {
    setShowProfileMenu(false);
    Swal.fire({
      title: "Are you sure?",
      text: "You will be redirected to the login page.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "No, stay",
      background: "#ffffff",
      borderRadius: "20px",
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: "Logged Out!",
          text: "Session closed successfully.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });

        setTimeout(() => {
          localStorage.clear();
          window.location.replace("/");
        }, 1500);
      }
    });
  };

  return (
    <div
      className={`dashboard-container ${isSidebarOpen ? "sidebar-active" : ""}`}
    >
      <div className="blob blob-admin-1"></div>
      <div className="blob blob-admin-2"></div>

      <aside
        className={`glass-sidebar ${isSidebarOpen ? "open" : "collapsed"}`}
      >
        <nav className="side-nav">
          <NavLink
            to="/admin-dashboard/stats"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaChartLine className="nav-icon" /> <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/students"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaUsers className="nav-icon" /> <span>Students</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/faculty"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaUserTie className="nav-icon" /> <span>Faculty</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/budget"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaWallet className="nav-icon" /> <span>Budget</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/notices"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaBullhorn className="nav-icon" /> <span>Global Notices</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/departments"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaBuilding className="nav-icon" /> <span>Academic</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/fees"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaFileInvoiceDollar className="nav-icon" />{" "}
            <span>Fee Records</span>
          </NavLink>
          <NavLink
            to="/admin-dashboard/adminleavereview"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaEnvelopeOpenText className="nav-icon" />{" "}
            <span>AdminLeaveReview</span>
          </NavLink>
        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="glass-topnav">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen && window.innerWidth <= 992 ? (
              <FaTimes />
            ) : (
              <FaBars />
            )}
          </button>

          <div className="user-header-group">
            <span className="welcome-text">
              Control Center: <strong>{adminName}</strong>
            </span>

            {/* 3. FIXED: Added the ref={dropdownRef} to the wrapper */}
            <div
              className="avatar-wrapper"
              ref={dropdownRef}
              style={{ position: "relative" }}
            >
              <div
                className="profile-avatar"
                style={{ background: "#4f46e5", cursor: "pointer" }}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                {adminName.charAt(0).toUpperCase()}
              </div>

              {showProfileMenu && (
                /* 4. FIXED: Added zIndex: 9999 to ensure it stays on top */
                <div className="profile-menu-dropdown" style={{ zIndex: 9999 }}>
                  <div className="menu-header">
                    <div className="menu-info"></div>
                  </div>
                  <hr className="menu-divider" />
                  <button
                    className="menu-item logout-link"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt /> Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section
          className="dashboard-content"
          style={{ width: "100%", overflowX: "hidden" }}
        >
          <Routes>
            <Route path="stats" element={<Adminoverview />} />
            <Route path="students" element={<Usermanagement />} />
            <Route path="faculty" element={<Usermanagement />} />
            <Route path="budget" element={<BudgetManager />} />
            <Route path="notices" element={<GlobalNotices />} />
            <Route path="departments" element={<Academicmanager />} />
            <Route path="fees" element={<FeeManager />} />
            <Route path="adminleavereview" element={<AdminLeaveReview />} />
            <Route path="/" element={<Adminoverview />} />
            {/* Catch-all to prevent "Zombie UI" blank screens */}
            <Route
              path="*"
              element={<Navigate to="/admin-dashboard/stats" replace />}
            />
          </Routes>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;
