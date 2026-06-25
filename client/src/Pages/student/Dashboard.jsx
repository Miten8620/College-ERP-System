import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import {
  FaPercentage,
  FaWallet,
  FaTasks,
  FaGraduationCap,
  FaBell,
  FaRobot, // 👈 Added for AI section header
} from "react-icons/fa";
import "./Dashboard.css";

const Dashboard = () => {
  const [stats, setStats] = useState({
    attendance: "0",
    dueFees: "0",
    pendingTasks: "0",
    spi: "N/A",
  });
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const syncDashboard = async () => {
      const enroll = localStorage.getItem("enrollment_no");
      try {
        const res = await API.get(`/student/dashboard-summary/${enroll}`);
        if (res.data.success) {
          setStats(res.data.stats);
          setNotifications(res.data.notifications);
        }
      } catch (err) {
        console.log("Stats sync delayed.");
      } finally {
        setLoading(false);
      }
    };
    syncDashboard();
  }, []);

  return (
    <div className="dashboard-home-wrapper animate-fade-in">
      <div className="welcome-section">
        <h1>Welcome Back, Student!</h1>
        <p>
          Here is your real-time academic progress for the current semester.
        </p>
        <span className="date-badge">
          {new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      </div>

      {/* --- 1. DYNAMIC STAT CARDS --- */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon att">
            <FaPercentage />
          </div>
          <div className="stat-info">
            <span>Avg. Attendance</span>
            <strong>{stats.attendance}%</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon fee">
            <FaWallet />
          </div>
          <div className="stat-info">
            <span>Due Fees</span>
            <strong>₹{stats.dueFees}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon task">
            <FaTasks />
          </div>
          <div className="stat-info">
            <span>Pending Tasks</span>
            <strong>{stats.pendingTasks}</strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon spi">
            <FaGraduationCap />
          </div>
          <div className="stat-info">
            <span>Current SPI</span>
            <strong>{stats.spi}</strong>
          </div>
        </div>
      </div>

      {/* --- 2. 🛑 NEW: AI INSIGHTS SECTION (Feature A) ---
      <div
        className="ai-insights-section animate-slide-up"
        style={{ margin: "30px 0" }}
      >
        <h3
          style={{
            marginBottom: "15px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontFamily: "Plus Jakarta Sans",
          }}
        >
          <FaRobot style={{ color: "#4A90E2" }} /> Smart Academic Forecasting
        </h3>
        <AcademicPredictor />
      </div> */}

      {/* --- 3. DYNAMIC NOTIFICATIONS --- */}
      <div className="notifications-container animate-slide-up">
        <h3>
          <FaBell className="notif-bell-icon" /> Recent Notifications
        </h3>

        <div className="notif-list">
          {notifications.length > 0 ? (
            notifications.map((n, i) => (
              <div
                key={i}
                className="notif-item"
                style={{ borderLeft: `5px solid ${n.color}` }}
              >
                <div className="notif-body">
                  <span className="notif-tag" style={{ color: n.color }}>
                    {n.type === "event"
                      ? "📢 ANNOUNCEMENT"
                      : "📝 NEW ASSIGNMENT"}
                  </span>
                  <p>{n.message}</p>
                </div>
                <span className="notif-time-tag">{n.time}</span>
              </div>
            ))
          ) : (
            <div className="empty-notif-box">
              <p>All caught up! No new academic alerts from SPCE.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
