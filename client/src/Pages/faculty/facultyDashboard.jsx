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
  FaUserCheck,
  FaTasks,
  FaGraduationCap,
  FaEnvelopeOpenText,
  FaBullhorn,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUserTie,
  FaTrashAlt,
  FaBookOpen,
  FaCalendarAlt,
  FaUserShield,
  FaEdit,
  // FaEnvelopeOpenText,
} from "react-icons/fa";
import API from "../../api/axiosConfig";
import "./FacultyDashboard.css";

import FacultyProfile from "./components/FacultyProfile";
import EditFacultyProfile from "./components/EditFacultyProfile";
import LeaveReview from "./components/Leavereview";
import GradeEntry from "./components/GradeEntry";
import AssignmentManager from "./components/AssignmentManager";
import StudyMaterialsView from "./components/StudyMaterialsView";
import AttendanceMarker from "./components/AttendanceMarker";
import EventPoster from "./components/EventPoster";
import TimetableGenerator from "./components/TimetableGenerator";
import FacultyAudit from "./components/FacultyAudit";
import FacultyLeaveApp from "./components/FacultyLeaveApp";
import PerformanceTracker from "./components/PerformanceTracker";
const FacultyEventsView = ({
  fetchMyEvents,
  myEvents,
  loading,
  handleDelete,
}) => {
  // --- Updated Return for FacultyEventsView ---
  return (
    <div className="split-layout-container animate-fade-in">
      <div className="feature-card">
        <div className="panel-header">
          <h3>
            <FaBullhorn /> Post New Event
          </h3>
          <p>Broadcast updates and activities to students.</p>
        </div>
        <EventPoster onPostSuccess={fetchMyEvents} />
      </div>

      <div className="feature-card">
        <div className="panel-header">
          <h3>
            <FaTasks /> Recent History
          </h3>
          <p>Status of your previously posted events.</p>
        </div>

        <div className="history-list-wrapper">
          {loading ? (
            <div className="loader-mini"></div>
          ) : myEvents.length > 0 ? (
            myEvents.map((event) => (
              /* 🛑 PREMIUM CARD LAYOUT */
              <div key={event.event_id} className="premium-history-item">
                <div className="history-item-details">
                  <span className="history-item-title">{event.title}</span>
                  <span className="history-item-date">
                    <FaCalendarAlt />{" "}
                    {new Date(event.event_date).toLocaleDateString()}
                  </span>
                </div>

                {/* 🛑 THE VIBRANT RED DELETE BUTTON */}
                <button
                  className="btn-delete-premium"
                  title="Delete Announcement"
                  onClick={() => handleDelete(event.event_id)}
                >
                  <FaTrashAlt />
                </button>
              </div>
            ))
          ) : (
            <div className="no-events-placeholder">
              <p>No active events found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function FacultyDashboard() {
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth > 992);
  const [facultyName, setFacultyName] = useState("Professor");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [myEvents, setMyEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const avatarRef = useRef(null); // Ref for Avatar Click-Outside

  const handleNavClick = () => {
    if (window.innerWidth <= 992) setSidebarOpen(false);
  };

  useEffect(() => {
    const savedName = localStorage.getItem("userName");
    if (savedName) setFacultyName(savedName);
    fetchMyEvents();

    const handleResize = () => {
      if (window.innerWidth > 992) setSidebarOpen(true);
      else setSidebarOpen(false);
    };

    // --- 🛑 RANDOM AREA TOUCHING LOGIC (Sidebar & Avatar) ---
    const handleClickOutside = (event) => {
      // 1. Close Avatar if clicking outside
      if (avatarRef.current && !avatarRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }

      // 2. Close Sidebar if touching "random area" (Main Content) on Mobile
      if (
        window.innerWidth <= 992 &&
        isSidebarOpen &&
        event.target.closest(".dashboard-main") &&
        !event.target.closest(".menu-toggle")
      ) {
        setSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarOpen]);

  const fetchMyEvents = async () => {
    try {
      const res = await API.get("/faculty/my-events");
      if (res.data.success) setMyEvents(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Event?",
      text: "This will remove it from the student portal.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#1a237e",
      confirmButtonText: "Yes, delete it!",
    });
    if (result.isConfirmed) {
      try {
        const res = await API.delete(`/faculty/events/${id}`);
        if (res.data.success) {
          setMyEvents(myEvents.filter((ev) => ev.event_id !== id));
          Swal.fire("Deleted!", "Event removed.", "success");
        }
      } catch (err) {
        Swal.fire("Error!", "Failed to delete.", "error");
      }
    }
  };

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
      borderRadius: "20px",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear();
        window.location.replace("/");
      }
    });
  };

  return (
    <div
      className={`dashboard-container ${isSidebarOpen ? "sidebar-active" : ""}`}
    >
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>

      <aside
        className={`glass-sidebar ${isSidebarOpen ? "open" : "collapsed"}`}
      >
        <nav className="side-nav">
          <NavLink
            to="/faculty-dashboard/audit-identities"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaUserShield className="nav-icon" /> <span>Student Audit</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/profile"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaUserTie className="nav-icon" /> <span>Profile</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/attendance"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaUserCheck className="nav-icon" /> <span>Attendance</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/assignments"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaTasks className="nav-icon" /> <span>Assignments</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/grades"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaGraduationCap className="nav-icon" /> <span>Grade Entry</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/leaves"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaEnvelopeOpenText className="nav-icon" />{" "}
            <span>Leave Review</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/events"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaBullhorn className="nav-icon" /> <span>Manage Events</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/materials"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaBookOpen className="nav-icon" /> <span>Study Materials</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/timetable-management"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaCalendarAlt className="nav-icon" /> <span>Timetable</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/FacultyLeaveApp"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaEnvelopeOpenText className="nav-icon" />{" "}
            <span>FacultyLeaveApp</span>
          </NavLink>
          <NavLink
            to="/faculty-dashboard/PerformanceTracker"
            className="nav-item"
            onClick={handleNavClick}
          >
            <FaEnvelopeOpenText className="nav-icon" />{" "}
            <span>PerformanceTracker</span>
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
              <FaTimes style={{ color: "#ef4444" }} />
            ) : (
              <FaBars />
            )}
          </button>

          <div className="user-header-group">
            <span className="welcome-text">
              Faculty: <strong>{facultyName}</strong>
            </span>

            <div className="avatar-wrapper" ref={avatarRef}>
              <div
                className="profile-avatar"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                {facultyName.charAt(0).toUpperCase()}
              </div>

              {showProfileMenu && (
                <div className="profile-menu-dropdown animate-pop-in">
                  {/* --- 👈 ADDED EDIT PROFILE LINK --- */}
                  <button
                    className="menu-item"
                    onClick={() => {
                      setShowProfileMenu(false);
                      navigate("/faculty-dashboard/edit-profile"); // 👈 Changed this path
                    }}
                  >
                    <FaEdit /> Edit Profile
                  </button>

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

        <section className="dashboard-content">
          <Routes>
            <Route path="edit-profile" element={<EditFacultyProfile />} />
            <Route path="profile" element={<FacultyProfile />} />
            <Route path="attendance" element={<AttendanceMarker />} />
            <Route
              path="events"
              element={
                <FacultyEventsView
                  fetchMyEvents={fetchMyEvents}
                  myEvents={myEvents}
                  loading={loading}
                  handleDelete={handleDelete}
                />
              }
            />
            <Route path="leaves" element={<LeaveReview />} />
            <Route path="grades" element={<GradeEntry />} />
            <Route path="assignments" element={<AssignmentManager />} />
            <Route path="materials" element={<StudyMaterialsView />} />
            <Route
              path="timetable-management"
              element={<TimetableGenerator />}
            />
            <Route path="audit-identities" element={<FacultyAudit />} />

            <Route path="FacultyLeaveApp" element={<FacultyLeaveApp />} />

            <Route path="PerformanceTracker" element={<PerformanceTracker />} />

            <Route
              path="*"
              element={<Navigate to="/faculty-dashboard/profile" replace />}
            />
          </Routes>
        </section>
      </main>
    </div>
  );
}

export default FacultyDashboard;
