// src/Pages/admin/components/AdminOverview.jsx

import React, { useEffect, useState } from "react";
import { FaUsers, FaUserTie, FaBuilding, FaWallet } from "react-icons/fa";
import API from "../../../api/axiosConfig";

const AdminOverview = () => {
  const [stats, setStats] = useState({
    students: 0,
    faculty: 0,
    departments: 0,
    revenue: 0,
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await API.get("/admin/stats");
        if (res.data.success) setStats(res.data.data);
      } catch (err) {
        console.error("Stats Error:", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="admin-stats-grid">
      <StatGlassCard
        title="Total Students"
        value={stats.students}
        icon={<FaUsers />}
        color="#6366f1"
      />
      <StatGlassCard
        title="Total Faculty"
        value={stats.faculty}
        icon={<FaUserTie />}
        color="#ec4899"
      />
      <StatGlassCard
        title="Departments"
        value={stats.departments}
        icon={<FaBuilding />}
        color="#8b5cf6"
      />
      <StatGlassCard
        title="Revenue Collected"
        value={`₹${Number(stats.revenue).toLocaleString()}`} // Formatted for money
        icon={<FaWallet />}
        color="#f59e0b"
      />
    </div>
  );
};

const StatGlassCard = ({ title, value, icon, color }) => (
  <div className="stat-glass-card">
    <div className="stat-content">
      <p className="stat-label">{title}</p>
      <h3 className="stat-value">{value}</h3>
    </div>
    <div className="stat-icon-box" style={{ color: color }}>
      {icon}
    </div>
  </div>
);

export default AdminOverview;
