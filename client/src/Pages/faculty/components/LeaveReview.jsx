import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaCheck,
  FaTimes,
  FaClipboardList,
  FaUser,
  FaCalendarAlt,
  FaCommentAlt,
  FaArrowLeft,
  FaFileAlt, // 👈 Added for Attachment icon
  FaExternalLinkAlt, // 👈 Added for "Open" icon
} from "react-icons/fa";
import "./LeaveReview.css";

const LeaveReview = () => {
  const [applications, setApplications] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [remarks, setRemarks] = useState("");

  // Inside LeaveReview.jsx

  const fetchLeaves = async () => {
    // 1. Grab the logged-in faculty's ID
    const facultyId = localStorage.getItem("userName");

    try {
      // 2. Send the ID in the URL to our updated route
      const res = await API.get(`/faculty/leave-applications/${facultyId}`);

      if (res.data.success) {
        setApplications(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch student leaves", err);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleAction = async (status) => {
    if (!selectedLeave) return;
    try {
      const res = await API.put(`/faculty/review-leave/${selectedLeave.id}`, {
        status,
        remarks,
      });
      if (res.data.success) {
        Swal.fire({
          title: status === "Approved" ? "Approved" : "Rejected",
          icon: status === "Approved" ? "success" : "error",
          confirmButtonColor: status === "Approved" ? "#22c55e" : "#ef4444",
        });
        setRemarks("");
        setSelectedLeave(null);
        fetchLeaves();
      }
    } catch (err) {
      Swal.fire("Error", "Action failed", "error");
    }
  };

  return (
    <div className="leave-review-wrapper animate-fade-in">
      <div
        className={`leave-split-layout ${selectedLeave ? "viewing-details" : "viewing-list"}`}
      >
        {/* --- LEFT PANEL --- */}
        <div className="leave-panel-left glass-card">
          <div className="panel-header-sleek">
            <div className="header-title">
              <FaClipboardList className="header-icon-primary" />
              <div>
                <h3>Pending Requests</h3>
                <p>
                  {applications.filter((a) => a.status === "Pending").length}{" "}
                  Students
                </p>
              </div>
            </div>
          </div>

          <div className="leave-scroll-area">
            {applications
              .filter((a) => a.status === "Pending")
              .map((leave) => (
                <div
                  key={leave.id}
                  className={`leave-mini-card ${selectedLeave?.id === leave.id ? "active-leave" : ""}`}
                  onClick={() => setSelectedLeave(leave)}
                >
                  <div className="mini-card-info">
                    <span className="student-name-tag">{leave.full_name}</span>
                    <span className="reason-snippet">{leave.reason}</span>
                    {/* Tiny indicator for attachment */}
                    {leave.attachment && (
                      <span className="attachment-indicator-dot">
                        📎 Proof Attached
                      </span>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* --- RIGHT PANEL --- */}
        <div className="leave-panel-right glass-card">
          {selectedLeave ? (
            <div className="review-workspace animate-pop-in">
              <div className="workspace-scroll-content">
                <div className="review-details-grid">
                  <div className="detail-item">
                    <label>
                      <FaUser /> Student
                    </label>
                    <p>{selectedLeave.full_name}</p>
                  </div>
                  <div className="detail-item">
                    <label>
                      <FaCalendarAlt /> Duration
                    </label>
                    <p>
                      {new Date(selectedLeave.from_date).toLocaleDateString()}{" "}
                      to {new Date(selectedLeave.to_date).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="detail-item">
                  <label>Reason</label>
                  <div className="reason-text-box">{selectedLeave.reason}</div>
                </div>

                {/* --- 🛑 NEW ATTACHMENT SECTION --- */}
                <div className="detail-item">
                  <label>
                    <FaFileAlt /> Proof / Attachment
                  </label>
                  {selectedLeave.attachment ? (
                    <div className="attachment-review-box">
                      <div className="file-preview-info">
                        <FaFileAlt className="file-icon" />
                        <span>Document Loaded</span>
                      </div>
                      <a
                        href={`http://localhost:5000/uploads/leaves/${selectedLeave.attachment}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-view-proof"
                      >
                        <FaExternalLinkAlt /> View Full Document
                      </a>
                    </div>
                  ) : (
                    <div className="no-attachment-box">
                      No attachment provided by student
                    </div>
                  )}
                </div>

                <div className="remarks-area">
                  <label>
                    <FaCommentAlt /> Feedback
                  </label>
                  <textarea
                    placeholder="Enter remarks..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows="3"
                  />
                </div>
              </div>

              <div className="review-actions">
                <button
                  className="btn-approve-steady"
                  onClick={() => handleAction("Approved")}
                >
                  <FaCheck /> Approve
                </button>
                <button
                  className="btn-reject-premium"
                  onClick={() => handleAction("Rejected")}
                >
                  <FaTimes /> Reject
                </button>
              </div>
            </div>
          ) : (
            <div className="selection-placeholder">
              <div className="pulse-icon">📂</div>
              <h3>Select a Request</h3>
              <p>Choose a student from the left to begin.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveReview;
