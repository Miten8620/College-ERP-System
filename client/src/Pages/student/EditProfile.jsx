import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import Swal from "sweetalert2";
import "./EditProfile.css";
import {
  FaSave,
  FaUserEdit,
  FaArrowLeft,
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaTint,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";

// ... (imports remain the same)

const EditProfile = () => {
  const navigate = useNavigate();
  const enrollment_no = localStorage.getItem("enrollment_no");

  const [formData, setFormData] = useState({
    full_name: "",
    phone: "", // 🔄 Standardized
    personal_email: "", // 🔄 Standardized
    permanent_address: "", // 🔄 Standardized
    blood_group: "",
    batch: "", // 🆕 Added Batch
    bio: "",
  });

  useEffect(() => {
    const fetchCurrentData = async () => {
      try {
        const res = await API.get(`/student/profile/${enrollment_no}`);
        if (res.data.success) {
          const d = Array.isArray(res.data.data)
            ? res.data.data[0]
            : res.data.data;
          setFormData({
            full_name: d.full_name || "",
            phone: d.phone || d.mobile_no || "",
            personal_email: d.personal_email || d.alt_email || "",
            permanent_address: d.permanent_address || d.address || "",
            blood_group: d.blood_group || "",
            batch: d.batch || "",
            bio: d.bio || "",
          });
        }
      } catch (err) {
        console.error("Load failed");
      }
    };
    fetchCurrentData();
  }, [enrollment_no]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(
        `/student/update-profile/${enrollment_no}`,
        formData,
      );
      if (res.data.success) {
        localStorage.setItem("userName", formData.full_name);
        await Swal.fire("Success", "Profile Updated!", "success");
        window.location.href = "/student-dashboard/profile"; // Force fresh sync
      }
    } catch (err) {
      Swal.fire("Error", "Update failed", "error");
    }
  };

  return (
    <div className="edit-profile-wrapper">
      {/* ... Header ... */}
      <form onSubmit={handleSubmit}>
        <div className="edit-grid-container">
          {/* Card 1: Academic */}
          <div className="info-card-morphic">
            <h3 className="card-label">🎓 Academic Info</h3>
            <div className="input-field">
              <label>Full Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) =>
                  setFormData({ ...formData, full_name: e.target.value })
                }
              />
            </div>
            <div className="input-field">
              <label>Batch Year</label>
              <input
                type="text"
                placeholder="e.g. 2022-26"
                value={formData.batch}
                onChange={(e) =>
                  setFormData({ ...formData, batch: e.target.value })
                }
              />
            </div>
          </div>

          {/* Card 2: Contact */}
          <div className="info-card-morphic">
            <h3 className="card-label">📧 Contact Info</h3>
            <div className="input-field">
              <label>Mobile</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
              />
            </div>
            <div className="input-field">
              <label>Alt Email</label>
              <input
                type="email"
                value={formData.personal_email}
                onChange={(e) =>
                  setFormData({ ...formData, personal_email: e.target.value })
                }
              />
            </div>
            <div className="input-field">
              <label>Address</label>
              <textarea
                value={formData.permanent_address}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    permanent_address: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="info-card-morphic">
            <h3 className="card-label">🏛️ Institute Info</h3>
            {/* ... Campus Locked ... */}
            <div className="input-field">
              <label>
                <FaTint /> Blood Group
              </label>
              <select
                value={formData.blood_group}
                onChange={(e) =>
                  setFormData({ ...formData, blood_group: e.target.value })
                }
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="B+">B+</option>
                <option value="O+">O+</option>
                <option value="AB+">AB+</option>
              </select>
            </div>
            <div className="input-field">
              <label>Bio / Motto</label>
              <input
                type="text"
                value={formData.bio}
                onChange={(e) =>
                  setFormData({ ...formData, bio: e.target.value })
                }
              />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="save-btn-premium">
            <FaSave /> Save Official Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditProfile;
