import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import "./Attendance.css";
import {
  FaBook,
  FaInfoCircle,
  FaChartPie,
  FaExclamationTriangle,
  FaSync,
} from "react-icons/fa";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const Attendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = [
    "#6366f1",
    "#ec4899",
    "#8b5cf6",
    "#f59e0b",
    "#10b981",
    "#3b82f6",
    "#ef4444",
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    setLoading(true);
    API.get("/student/attendance-stats")
      .then((res) => {
        const filteredData = (res.data.data || []).slice(0, 7);
        setAttendanceData(filteredData);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Attendance API Error:", err);
        setLoading(false);
      });
  };

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader-blob"></div>
        <p>Generating Attendance Analytics...</p>
      </div>
    );

  const chartData = attendanceData.map((item) => ({
    name: item.subject_name || item.subject_id,
    value: parseFloat(item.percentage),
  }));

  return (
    <div className="attendance-analytics-container animate-fade-in">
      <div className="feature-card">
        {/* --- 1. UNIFIED STEADY HEADER --- */}
        <div className="student-internal-header">
          <div className="student-header-left">
            <h2>
              <FaChartPie /> Attendance Overview
            </h2>
            <p>Analytical breakdown of your subject-wise presence.</p>
          </div>
          <div className="student-header-right">
            <span className="attendance-summary-badge">
              {attendanceData.length} / 7 Subjects Tracked
            </span>
          </div>
        </div>

        {/* --- 2. CONTENT AREA (Chart or Notice) --- */}
        {attendanceData.length === 0 ? (
          <div className="official-notice-inner animate-pop-in">
            <div className="notice-content-wrapper">
              <FaExclamationTriangle className="warning-icon-large" />
              <h3>IMPORTANT NOTICE</h3>
              <p className="main-warning">
                "Attend your lectures regularly. Please be advised that
                <strong> 75% minimum attendance </strong> is mandatory."
              </p>
              <div className="warning-divider"></div>
              <p className="sub-warning">
                Record verification pending. You are currently not permitted for
                examinations.
              </p>
              <button onClick={fetchData} className="btn-refresh-steady">
                <FaSync /> Sync My Status
              </button>
            </div>
          </div>
        ) : (
          <div className="pie-analysis-grid">
            <div className="chart-section-steady">
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="legend-section-steady">
              <h4 className="legend-title-steady">
                <FaInfoCircle /> Subject Details
              </h4>
              <div className="legend-list-scroll">
                {attendanceData.map((item, index) => (
                  <div key={index} className="legend-item-steady">
                    <div
                      className="legend-color-indicator"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    ></div>
                    <div className="legend-text-row">
                      <span className="subject-name-text">
                        {item.subject_name || item.subject_id}
                      </span>
                      <div className="subject-pills">
                        <span
                          className={`pill-percent ${item.percentage < 75 ? "low" : "good"}`}
                        >
                          {item.percentage}%
                        </span>
                        <span className="pill-count">
                          {item.attended_classes}/{item.total_classes}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="footer-note">
                <p>
                  * 75% threshold is strictly monitored for exam hall entry.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;
