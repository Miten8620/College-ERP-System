import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import { FaTrophy, FaCheck, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import "./PerformanceTracker.css";

const PerformanceTracker = () => {
  const [achievements, setAchievements] = useState([]);
  const [hodMessage, setHodMessage] = useState("");

  const facultyName = localStorage.getItem("userName");

  const fetchPendingAchievements = async () => {
    try {
      const res = await API.get(`/faculty/pending-achievements/${facultyName}`);
      if (res.data.success) {
        setAchievements(res.data.data);
        if (res.data.message) {
          setHodMessage(res.data.message);
        }
      }
    } catch (err) {
      console.error("Failed to fetch achievements", err);
    }
  };

  useEffect(() => {
    fetchPendingAchievements();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      const res = await API.put(`/faculty/verify-achievement/${id}`, {
        status,
        remarks: `Verified by ${facultyName}`,
      });
      if (res.data.success) {
        Swal.fire(
          status,
          `Achievement marked as ${status}`,
          status === "Verified" ? "success" : "error",
        );
        fetchPendingAchievements(); // Refresh list after verifying
      }
    } catch (err) {
      Swal.fire("Error", "Could not process verification", "error");
    }
  };

  return (
    <div className="performance-wrapper animate-fade-in">
      <div className="achievements-section glass-card animate-pop-in">
        <div className="section-header">
          <h3>
            <FaTrophy /> Verify Student Achievements
          </h3>
          <p>
            Review and verify extra-curricular certificates submitted by
            students.
          </p>
        </div>

        {hodMessage ? (
          // Warning for normal professors
          <div className="not-hod-warning">
            <FaTimes className="warning-icon" />
            <h4>Access Restricted</h4>
            <p>{hodMessage}</p>
          </div>
        ) : (
          // Grid for HODs
          <div className="achievement-grid">
            {achievements.length === 0 ? (
              <p className="no-data-text">No pending achievements to verify.</p>
            ) : (
              achievements.map((item) => (
                <div key={item.id} className="achievement-card">
                  <div className="achieve-header">
                    <span className={`level-badge ${item.level.toLowerCase()}`}>
                      {item.level}
                    </span>
                    <span className="category-text">{item.category}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p className="student-info">
                    By: <strong>{item.full_name}</strong> ({item.enrollment_no})
                  </p>

                  {item.proof_document && (
                    <a
                      href={`http://localhost:5000/uploads/achievements/${item.proof_document}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-view-proof-achieve"
                    >
                      <FaExternalLinkAlt /> View Certificate
                    </a>
                  )}

                  <div className="achieve-actions">
                    <button
                      className="btn-verify"
                      onClick={() => handleVerify(item.id, "Verified")}
                    >
                      <FaCheck /> Verify
                    </button>
                    <button
                      className="btn-reject"
                      onClick={() => handleVerify(item.id, "Rejected")}
                    >
                      <FaTimes /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceTracker;
