import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import {
  FaGraduationCap,
  FaEnvelope,
  FaUniversity,
  FaPhoneAlt,
  FaMapMarkerAlt,
  FaTint,
  FaIdCard,
} from "react-icons/fa";
import "./Profile.css";
import NoticeSlider from "../../components/Notice/NoticeSlider";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [spiData, setSpiData] = useState({ spi: "N/A", sem: "6" });

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const enrollment_no = localStorage.getItem("enrollment_no");

        // 1. Fetch Profile Data
        const profileRes = await API.get(`/student/profile/${enrollment_no}`);

        console.log("RAW API RESPONSE:", profileRes.data);

        if (profileRes.data.success && profileRes.data.data) {
          const rawData = profileRes.data.data;

          // 🛑 THE CRITICAL FIX: Ensure we get the object, even if it's in an array
          const finalUserObject = Array.isArray(rawData) ? rawData[0] : rawData;

          console.log("FINAL USER OBJECT SET TO STATE:", finalUserObject);
          setUser(finalUserObject);
        }

        // 2. Fetch Academic Marks
        const marksRes = await API.get("/student/marksheet-data");
        if (marksRes.data?.data?.length > 0) {
          const latest = marksRes.data.data[0];
          setSpiData({
            spi: (parseFloat(latest.total_percentage) / 10).toFixed(2),
            sem: latest.semester || "6",
          });
        }
      } catch (err) {
        console.error("Dashboard Sync Error:", err);
      }
    };

    fetchDashboardData();
  }, []); // Keep empty to run on mount
  if (!user)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Syncing Academic Identity...</p>
      </div>
    );

  return (
    <div className="profile-tile-container animate-fade-in">
      <div className="profile-notice-banner">
        <NoticeSlider />
      </div>

      {/* Identity Tile */}
      <div className="glass-morphic main-profile-tile">
        <div className="avatar-circle">
          {user.full_name ? user.full_name.charAt(0).toUpperCase() : "S"}
        </div>
        <div className="profile-intro">
          <h1>{user.full_name}</h1> {/* 🔄 Should show PARTH now */}
          <p>B.E. {user.department} | SPCE</p>
          <p className="profile-bio">"{user.bio || "Academic Excellence"}"</p>
        </div>
      </div>

      {/* SPI Tile */}
      <div className="stat-tile navy-bg">
        <span className="tile-label-white">Current SPI</span>
        <h1 className="big-stat">{spiData.spi}</h1>
        <span className="stat-sub">Semester {spiData.sem}</span>
      </div>

      {/* 🎓 Academic Info Card */}
      <div className="glass-morphic">
        <div className="tile-title">
          <FaGraduationCap /> Academic Info
        </div>
        <div className="detail-row">
          <span className="detail-label">Enrollment</span>
          <span className="detail-value">{user.enrollment_no}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Batch Year</span>
          <span className="detail-value">{user.batch || "Not Set"}</span>
        </div>
      </div>

      {/* 📧 Contact Info - UPDATED WITH NEW DB FIELDS */}
      {/* 📧 Contact Info Card */}
      <div className="glass-morphic">
        <div className="tile-title">
          <FaEnvelope /> Contact Info
        </div>
        <div className="detail-row">
          <span className="detail-label">Alt Email</span>
          <span className="detail-value">
            {user.personal_email || "Not Provided"}
          </span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Mobile</span>
          <span className="detail-value">{user.phone || "Not Provided"}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Address</span>
          <span className="detail-value address-text">
            {user.permanent_address || "Not Provided"}
          </span>
        </div>
      </div>

      {/* 🏛️ Institute & Personal Info */}
      <div className="glass-morphic">
        <div className="tile-title">
          <FaUniversity /> Institute Info
        </div>
        <div className="detail-row">
          <span className="detail-label">
            <FaTint color="#ef4444" /> Blood Group
          </span>
          <span className="detail-value">{user.blood_group || "O+"}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Campus</span>
          <span className="detail-value">Main Wing</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">
            <FaIdCard /> ID Type
          </span>
          <span className="detail-value">ERP Digital</span>
        </div>
      </div>
    </div>
  );
};

export default Profile;
