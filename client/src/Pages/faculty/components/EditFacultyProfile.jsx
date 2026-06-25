import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaUserTie,
  FaEnvelope,
  FaBuilding,
  FaBriefcase,
  FaHistory,
  FaSave,
  FaArrowLeft,
  FaIdBadge,
} from "react-icons/fa";
import "./EditFacultyProfile.css";

const EditFacultyProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: "Dr. Tirth Parekh",
    email: "faculty1@spcet.ac.in",
    department: "Computer Engineering",
    role: "Associate Professor",
    experience: "0",
    faculty_id: "1",
    status: "ACTIVE",
  });

  useEffect(() => {
    const fetchFacultyData = async () => {
      try {
        const res = await API.get("/faculty/profile-details");
        if (res.data.success) {
          setFormData(res.data.data);
        }
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFacultyData();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put("/faculty/update-profile", formData);
      if (res.data.success) {
        Swal.fire("Success", "Profile updated successfully!", "success");
        navigate("/faculty-dashboard/profile");
      }
    } catch (err) {
      Swal.fire("Error", "Failed to update profile", "error");
    }
  };

  if (loading) return <div className="loader">Loading Faculty Records...</div>;

  return (
    <div className="edit-faculty-wrapper animate-fade-in">
      <div className="attendance-style-outer-card">
        {/* --- Header Section --- */}
        <div className="edit-profile-header">
          <div className="header-left">
            <button className="back-btn" onClick={() => navigate(-1)}>
              <FaArrowLeft />
            </button>
            <div>
              <h2>Edit Professional Profile</h2>
              <p>Update your academic and administrative details.</p>
            </div>
          </div>
          <div className="faculty-id-tag">
            <FaIdBadge /> ID: {formData.faculty_id}
          </div>
        </div>

        <hr className="header-divider" />

        <form onSubmit={handleSubmit} className="edit-faculty-form">
          <div className="form-grid">
            {/* Full Name */}
            <div className="form-group">
              <label>
                <FaUserTie /> Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            {/* Email (Official) */}
            <div className="form-group">
              <label>
                <FaEnvelope /> Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* Department */}
            <div className="form-group">
              <label>
                <FaBuilding /> Department
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
              >
                <option value="Computer Engineering">
                  Computer Engineering
                </option>
                <option value="Information Technology">
                  Information Technology
                </option>
                <option value="Electrical Engineering">
                  Electrical Engineering
                </option>
                <option value="Mechanical Engineering">
                  Mechanical Engineering
                </option>
              </select>
            </div>

            {/* Role / Designation */}
            <div className="form-group">
              <label>
                <FaBriefcase /> Designation
              </label>
              <input
                type="text"
                name="role"
                value={formData.role}
                onChange={handleChange}
                placeholder="Ex: Associate Professor"
              />
            </div>

            {/* Total Experience */}
            <div className="form-group">
              <label>
                <FaHistory /> Years of Experience
              </label>
              <input
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
              />
            </div>

            {/* Professional Status (Read Only Example) */}
            <div className="form-group">
              <label>Academic Status</label>
              <input
                type="text"
                value={formData.status}
                className="read-only-input"
                readOnly
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate(-1)}
            >
              Discard Changes
            </button>
            <button type="submit" className="save-btn">
              <FaSave /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditFacultyProfile;
