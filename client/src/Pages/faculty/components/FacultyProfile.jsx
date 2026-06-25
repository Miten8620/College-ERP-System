// src/Pages/faculty/components/FacultyProfile.jsx

import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import {
  FaUserTie,
  FaBriefcase,
  FaIdBadge,
  FaCalendarAlt,
  FaChalkboardTeacher,
} from "react-icons/fa";
import "./FacultyProfile.css";
import NoticeSlider from "../../../components/Notice/NoticeSlider";

const FacultyProfile = () => {
  const [faculty, setFaculty] = useState(null);

  useEffect(() => {
    const fetchFacultyData = async () => {
      try {
        const res = await API.get("/faculty/profile-details");
        setFaculty(res.data.data);
      } catch (err) {
        console.error("Faculty Sync Error:", err);
      }
    };
    fetchFacultyData();
  }, []);

  if (!faculty)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Syncing Academic Profile...</p>
      </div>
    );

  return (
    <div className="faculty-profile-container">
      {/* Spans full width at the top */}
      <div className="faculty-notice-banner">
        <NoticeSlider />
      </div>

      {/* Main Identity Tile */}
      <div className="glass-tile main-identity-tile">
        <div className="profile-avatar-circle">
          {faculty.full_name ? faculty.full_name.charAt(0).toUpperCase() : "F"}
        </div>
        <div className="identity-details">
          <h1 className="faculty-main-name">{faculty.full_name}</h1>
          <p className="faculty-profession">
            <FaChalkboardTeacher /> {faculty.profession || "Senior Faculty"}
          </p>
          <span className="status-badge-active">ACTIVE</span>
        </div>
      </div>

      {/* Experience Tile */}
      <div className="stat-tile navy-bg">
        <span className="stat-label-white">Total Experience</span>
        <h1 className="big-stat-val">{faculty.experience || "0"}</h1>
        <span className="stat-sub-text">Years in Academia</span>
      </div>

      <div className="glass-tile">
        <div className="tile-header-navy">
          <FaBriefcase /> Work Details
        </div>
        <div className="info-row-item">
          <span className="info-label-text">Department</span>
          <span className="info-value-text">{faculty.department}</span>
        </div>
        <div className="info-row-item">
          <span className="info-label-text">Role</span>
          <span className="info-value-text">
            {faculty.work_role || "Associate Professor"}
          </span>
        </div>
      </div>

      <div className="glass-tile">
        <div className="tile-header-navy">
          <FaIdBadge /> Identification
        </div>
        <div className="info-row-item">
          <span className="info-label-text">Faculty ID</span>
          <span className="info-value-text">#{faculty.faculty_id}</span>
        </div>
        <div className="info-row-item">
          <span className="info-label-text">Email</span>
          <span className="info-value-text">{faculty.email}</span>
        </div>
      </div>

      <div className="glass-tile">
        <div className="tile-header-navy">
          <FaCalendarAlt /> Milestones
        </div>
        <div className="info-row-item">
          <span className="info-label-text">Joined On</span>
          <span className="info-value-text">
            {new Date(faculty.joining_date).toLocaleDateString()}
          </span>
        </div>
        <div className="info-row-item">
          <span className="info-label-text">Status</span>
          <span className="info-value-text verified-text">Verified</span>
        </div>
      </div>
    </div>
  );
};

export default FacultyProfile;
