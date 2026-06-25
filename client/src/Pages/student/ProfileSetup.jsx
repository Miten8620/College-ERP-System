import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaGraduationCap,
  FaUserAlt,
  FaPhoneAlt,
  FaUsers,
  FaArrowRight,
  FaShieldAlt,
  FaCheckCircle,
  FaClock,
  FaExclamationTriangle,
} from "react-icons/fa";
import "./ProfileSetup.css";

const ProfileSetup = ({ onComplete }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState(
    localStorage.getItem("profileStatus") || "new",
  );
  const [remark, setRemark] = useState(
    localStorage.getItem("facultyRemark") || "",
  );
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    enrollment_no: "",
    full_name: "",
    gender: "",
    dob: "",
    blood_group: "",
    personal_email: "",
    phone: "",
    permanent_address: "",
    father_name: "",
    mother_name: "",
    parent_phone: "",
    department: "",
    semester: "",
    year: "",
    batch: "",
  });

  const token = localStorage.getItem("token");

  // --- PRE-FILL DATA & CHECK STATUS ---
  useEffect(() => {
    const fetchExistingData = async () => {
      const enroll = localStorage.getItem("enrollment_no");
      if (!enroll || enroll === "null") {
        setLoading(false);
        return;
      }

      try {
        const res = await API.get(`/student/profile-status/${enroll}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success) {
          if (res.data.exists) {
            setFormData(res.data.data);
          } else if (res.data.preFill) {
            setFormData((prev) => ({ ...prev, ...res.data.preFill }));
          }
        }
      } catch (err) {
        console.error("Error fetching profile data", err);
      } finally {
        setLoading(false);
      }
    };

    fetchExistingData();
    if (status === "verified") {
      Swal.fire({
        title: "Profile Verified! 🎉",
        text: "Faculty has approved your profile. Click 'Done' to access your dashboard.",
        icon: "success",
        confirmButtonText: "Done",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handleFinalCompletion();
        }
      });
    }
  }, [status, token]);

  const handleFinalCompletion = async () => {
    try {
      const enroll = localStorage.getItem("enrollment_no");
      const res = await API.post(
        "/student/complete-profile",
        { enrollment_no: enroll },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (res.data.success) {
        localStorage.setItem("profileStatus", "completed");
        await Swal.fire({
          title: "Registration Complete!",
          text: "You now have full access to your dashboard.",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
        navigate("/student-dashboard", { replace: true });
      }
    } catch (err) {
      Swal.fire("Error", "Could not finalize profile.", "error");
    }
  };

  const stepsInfo = [
    { id: 1, title: "Academic", icon: <FaGraduationCap /> },
    { id: 2, title: "Personal", icon: <FaUserAlt /> },
    { id: 3, title: "Contact", icon: <FaPhoneAlt /> },
    { id: 4, title: "Family", icon: <FaUsers /> },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post(
        "/student/submit-profile",
        { ...formData, dob: formData.dob || null },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      if (res.data.success) {
        await Swal.fire(
          "Success",
          "Identity submitted for Faculty Audit!",
          "success",
        );
        localStorage.setItem("profileStatus", "pending");
        setStatus("pending");
      }
    } catch (err) {
      Swal.fire("Error", "Submission failed. Check connection.", "error");
    }
  };

  if (status === "pending") {
    return (
      <div
        className="split-wizard-container animate-pop-in"
        style={{
          justifyContent: "center",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        <div className="status-card" style={{ padding: "40px" }}>
          <FaClock size={80} color="#f39c12" style={{ marginBottom: "20px" }} />
          <h2>Profile Under Audit</h2>
          <p>Your details are being verified by the Faculty.</p>
          <button
            onClick={() => {
              localStorage.clear();
              navigate("/");
            }}
            className="btn-back"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="setup-page-bg">
      <div className="split-wizard-container animate-pop-in">
        <div className="wizard-sidebar">
          <div className="sidebar-header">
            <FaShieldAlt className="sidebar-logo" />
            <h3>SPCE PORTAL</h3>
          </div>

          {status === "rejected" && (
            <div
              className="remark-banner"
              style={{
                background: "#ffebee",
                color: "#c62828",
                padding: "15px",
                borderRadius: "8px",
                margin: "10px",
              }}
            >
              <FaExclamationTriangle />
              <div style={{ fontSize: "12px", marginTop: "5px" }}>
                <strong>REJECTED:</strong> {remark}
              </div>
            </div>
          )}

          <div className="steps-list">
            {stepsInfo.map((s) => (
              <div
                key={s.id}
                className={`step-item ${step === s.id ? "active" : ""} ${step > s.id ? "completed" : ""}`}
              >
                <div className="step-icon-box">
                  {step > s.id ? <FaCheckCircle /> : s.icon}
                </div>
                <div className="step-text">
                  <span>STEP {s.id}</span>
                  <p>{s.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="wizard-main-content">
          <div className="form-header">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h2>{stepsInfo[step - 1].title} Details</h2>
                <p>Provide accurate information for verification.</p>
              </div>
            </div>
          </div>

          <div className="form-body">
            {step === 1 && (
              <div className="form-step-fade">
                <div className="input-group-modern">
                  <label>Enrollment Number</label>
                  <input
                    type="text"
                    placeholder="Type Enrollment No..."
                    value={formData.enrollment_no || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        enrollment_no: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="input-group-modern">
                  <label>Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
                    required
                  >
                    <option value="">Select Department</option>
                    <option value="Computer">Computer Engineering</option>
                    <option value="IT">IT Engineering</option>
                  </select>
                </div>
                <div className="input-row">
                  <div className="input-group-modern">
                    <label>Year</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) =>
                        setFormData({ ...formData, year: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="input-group-modern">
                    <label>Semester</label>
                    <input
                      type="number"
                      value={formData.semester}
                      onChange={(e) =>
                        setFormData({ ...formData, semester: e.target.value })
                      }
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="form-step-fade">
                <div className="input-group-modern">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.full_name || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, full_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-row">
                  <div className="input-group-modern">
                    <label>Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) =>
                        setFormData({ ...formData, gender: e.target.value })
                      }
                      required
                    >
                      <option value="">Select</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="input-group-modern">
                    <label>Blood Group</label>
                    <input
                      type="text"
                      value={formData.blood_group}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          blood_group: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                </div>
                <div className="input-group-modern">
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dob ? formData.dob.split("T")[0] : ""}
                    onChange={(e) =>
                      setFormData({ ...formData, dob: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="form-step-fade">
                <div className="input-group-modern">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.personal_email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        personal_email: e.target.value,
                      })
                    }
                    required
                  />
                </div>
                <div className="input-group-modern">
                  <label>Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-group-modern">
                  <label>Address</label>
                  <textarea
                    rows="3"
                    value={formData.permanent_address}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        permanent_address: e.target.value,
                      })
                    }
                    required
                  />
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="form-step-fade">
                <div className="input-group-modern">
                  <label>Father's Name</label>
                  <input
                    type="text"
                    value={formData.father_name}
                    onChange={(e) =>
                      setFormData({ ...formData, father_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-group-modern">
                  <label>Mother's Name</label>
                  <input
                    type="text"
                    value={formData.mother_name}
                    onChange={(e) =>
                      setFormData({ ...formData, mother_name: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="input-group-modern">
                  <label>Parent Phone</label>
                  <input
                    type="text"
                    value={formData.parent_phone}
                    onChange={(e) =>
                      setFormData({ ...formData, parent_phone: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
            )}
          </div>

          <div className="form-footer">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="btn-back"
              >
                Back
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="btn-next"
              >
                Continue <FaArrowRight />
              </button>
            ) : (
              <button type="submit" className="btn-submit">
                {status === "rejected"
                  ? "Resubmit for Audit"
                  : "Finish Submission"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileSetup;
