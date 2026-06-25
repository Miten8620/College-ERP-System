import React, { useState, useEffect, useRef } from "react";
import {
  NavLink,
  Routes,
  Route,
  useNavigate,
  Navigate,
} from "react-router-dom";
import Swal from "sweetalert2";
import API from "../../api/axiosConfig";
import {
  FaUser,
  FaClipboardCheck,
  FaFileInvoiceDollar,
  FaGraduationCap,
  FaCloudUploadAlt,
  FaBook,
  FaCalendarAlt,
  FaCalendarPlus,
  FaEnvelopeOpenText,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaHourglassHalf,
  FaThLarge, // 👈 Added for Dashboard Icon
  FaUserEdit,
  FaTrophy,
  FaCrown,
} from "react-icons/fa";
import "./StudentDashboard.css";

// --- IMPORTS ---
import Profile from "./Profile";
import ProfileSetup from "./ProfileSetup";
import EditProfile from "./EditProfile";
import Attendance from "./Attendance";
import Fees from "./Fees";
import Marksheet from "./Marksheet";
import Assignments from "./Assignments";
import Materials from "./Materials";
import LeaveApp from "./LeaveApp";
import Timetable from "./Timetable";
import EventBanner from "../../components/EventBanner";
import DashboardHome from "./Dashboard";
import AcademicPredictor from "./AcademicPredictor";
import StudentAchievements from "./StudentAchievements";
import HallOfFame from "./HallOfFame";

function StudentDashboard() {
  // --- 1. STATE MANAGEMENT ---
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth > 992);
  const [userName, setUserName] = useState("Student");
  const [profileStatus, setProfileStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const menuRef = useRef(null); // 👈 Create a reference for the dropdown
  const sidebarRef = useRef(null); // 👈 New ref for sidebar

  const navigate = useNavigate();
  const enrollment_no = localStorage.getItem("enrollment_no");
  const token = localStorage.getItem("token");

  // --- 2. INITIALIZATION & SECURITY ---
  useEffect(() => {
    const savedName = localStorage.getItem("userName");
    const savedEmail = localStorage.getItem("userEmail");
    if (savedName) setUserName(savedName.split(" ")[0]);
    else if (savedEmail) setUserName(savedEmail.split("@")[0]);

    checkIdentity();

    const handleResize = () => {
      if (window.innerWidth > 992) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      // 1. Close Avatar Dropdown
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }

      // 3. Close Sidebar (Only on mobile/tablet when window <= 992)
      if (
        window.innerWidth <= 992 &&
        sidebarRef.current &&
        !sidebarRef.current.contains(event.target) &&
        !event.target.closest(".menu-toggle")
      ) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showProfileMenu, isSidebarOpen]);

  const checkIdentity = async () => {
    if (!token || !enrollment_no) {
      window.location.replace("/");
      return;
    }

    try {
      const res = await API.get(`/student/profile-status/${enrollment_no}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data.exists) {
        setProfileStatus("none");
      } else {
        const status = res.data.data.profile_status.toLowerCase();
        setProfileStatus(status);
        if (res.data.data.full_name) setUserName(res.data.data.full_name);
      }
    } catch (err) {
      console.error("Identity check failed", err);
      if (err.response?.status === 401) {
        localStorage.clear();
        window.location.replace("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleNavClick = () => {
    if (window.innerWidth <= 992) setSidebarOpen(false);
  };

  const handleLogout = () => {
    setShowProfileMenu(false);
    Swal.fire({
      title: "Confirm Logout?",
      text: "Session data will be cleared.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#4f46e5",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Yes, Logout",
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: "Logged Out!",
          icon: "success",
          timer: 1000,
          showConfirmButton: false,
        });
        setTimeout(() => {
          localStorage.clear();
          window.location.replace("/");
        }, 1000);
      }
    });
  };

  if (loading) {
    return (
      <div className="identity-loader-container">
        <div className="loader-blob"></div>
        <p>Verifying Academic Identity...</p>
      </div>
    );
  }

  if (profileStatus !== "completed") {
    return (
      <div className="setup-page-wrapper">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="centered-setup-container">
          <ProfileSetup onComplete={checkIdentity} />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`dashboard-container ${isSidebarOpen ? "sidebar-active" : ""}`}
    >
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      {showEventModal && (
        <div className="modal-overlay" onClick={() => setShowEventModal(false)}>
          <div className="glass-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="close-modal"
              onClick={() => setShowEventModal(false)}
            >
              <FaTimes />
            </button>
            <div className="modal-content-inner">
              <FaHourglassHalf className="waiting-icon" />
              <h2>Upcoming Events</h2>
              <p>Waiting for events... Stay tuned for updates from SPCE!</p>
              <button
                className="ok-btn"
                onClick={() => setShowEventModal(false)}
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🛑 UPDATED: Added ref={sidebarRef} to detect outside clicks on mobile */}
      <aside
        ref={sidebarRef}
        className={`glass-sidebar ${isSidebarOpen ? "open" : "collapsed"}`}
      >
        <nav className="side-nav">
          <NavLink
            to="/student-dashboard"
            end
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaThLarge className="nav-icon" /> <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/student-dashboard/attendance"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaClipboardCheck className="nav-icon" /> <span>Attendance</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/fees"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaFileInvoiceDollar className="nav-icon" />{" "}
            <span>Fees & Receipts</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/grades"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaGraduationCap className="nav-icon" /> <span>Marksheet</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/assignments"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaCloudUploadAlt className="nav-icon" /> <span>Assignments</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/materials"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaBook className="nav-icon" /> <span>Materials</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/events"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaCalendarPlus className="nav-icon" /> <span>Campus Events</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/leave"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaEnvelopeOpenText className="nav-icon" /> <span>Leave App</span>
          </NavLink>
          <NavLink
            to="/student-dashboard/timetable"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaCalendarAlt className="nav-icon" /> <span>Timetable</span>
          </NavLink>

          {/* 🛑 UPDATED: FIXED PATH & CSS CLASS TO MATCH YOUR THEME */}
          <NavLink
            to="/student-dashboard/achievements"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaTrophy className="nav-icon" />
            <span>Achievements</span>
          </NavLink>

          {/* 🛑 UPDATED: FIXED PATH & CSS CLASS TO MATCH YOUR THEME */}
          <NavLink
            to="/student-dashboard/hall-of-fame"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaCrown className="nav-icon" />
            <span>Hall of Fame</span>
          </NavLink>
        </nav>

        <NavLink
          to="/student-dashboard/predict"
          className="nav-item"
          onClick={handleNavClick}
        >
          <FaGraduationCap className="nav-icon" style={{ color: "#4f46e5" }} />
          <span>AI Predictor</span>
        </NavLink>
      </aside>

      <main className="dashboard-main">
        <header className="glass-topnav">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!isSidebarOpen)}
          >
            {isSidebarOpen && window.innerWidth <= 992 ? (
              <FaTimes style={{ color: "#ef4444" }} />
            ) : (
              <FaBars />
            )}
          </button>
          <div className="user-header-group">
            <span className="welcome-text">
              Welcome, <strong>{userName}</strong>
            </span>

            <div className="avatar-wrapper" ref={menuRef}>
              <div
                className="profile-avatar"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                {userName.charAt(0).toUpperCase()}
              </div>

              {showProfileMenu && (
                <div className="profile-menu-dropdown animate-pop-in">
                  <div className="menu-header">
                    <p className="menu-title-header"></p>
                  </div>

                  <hr className="menu-divider" />

                  <button
                    className="menu-item"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/student-dashboard/profile");
                    }}
                  >
                    <FaUser /> <span>My Profile</span>
                  </button>

                  <button
                    className="menu-item edit-link"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/student-dashboard/profile/edit");
                    }}
                  >
                    <FaUserEdit /> <span>Edit Profile</span>
                  </button>

                  <button
                    className="menu-item logout-link"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt /> <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="dashboard-content">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="profile" element={<Profile />} />
            <Route path="profile/edit" element={<EditProfile />} />{" "}
            <Route path="attendance" element={<Attendance />} />
            <Route path="fees" element={<Fees />} />
            <Route path="grades" element={<Marksheet />} />
            <Route path="assignments" element={<Assignments />} />
            <Route path="materials" element={<Materials />} />
            <Route path="leave" element={<LeaveApp />} />
            <Route path="timetable" element={<Timetable />} />
            <Route path="events" element={<EventBanner />} />
            <Route path="achievements" element={<StudentAchievements />} />
            <Route path="hall-of-fame" element={<HallOfFame />} />
            <Route path="predict" element={<AcademicPredictor />} />
            <Route
              path="*"
              element={<Navigate to="/student-dashboard" replace />}
            />
          </Routes>
        </section>
      </main>
    </div>
  );
}

export default StudentDashboard;
