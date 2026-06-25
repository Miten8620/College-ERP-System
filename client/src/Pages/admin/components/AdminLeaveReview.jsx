import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaCheck,
  FaTimes,
  FaClipboardList,
  FaUserTie,
  FaCalendarAlt,
  FaCommentAlt,
  FaArrowLeft,
  FaFileAlt, // 👈 Imported for the file icon
  FaExternalLinkAlt, // 👈 Imported for the external link icon
} from "react-icons/fa";
import "../../faculty/components/LeaveReview.css";

const FacultyLeaveReview = () => {
  const [applications, setApplications] = useState([]);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [remarks, setRemarks] = useState("");

  // Fetch all faculty leaves from the Admin API
  const fetchLeaves = async () => {
    try {
      const res = await API.get("/admin/faculty-leaves");
      if (res.data.success) {
        setApplications(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch faculty leaves", err);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const handleAction = async (status) => {
    if (!selectedLeave) return;

    // Require remarks if the Admin is rejecting the leave
    if (status === "Rejected" && !remarks.trim()) {
      return Swal.fire(
        "Required",
        "Please provide a reason for rejection in the feedback box.",
        "warning",
      );
    }

    try {
      // 🛑 Make sure this route matches your adminRoutes.js exactly
      const res = await API.put(
        `/admin/review-faculty-leave/${selectedLeave.id}`,
        {
          status,
          remarks:
            remarks ||
            (status === "Approved" ? "Approved by Administration" : ""),
        },
      );

      if (res.data.success) {
        Swal.fire({
          title: status === "Approved" ? "Approved" : "Rejected",
          text: `Faculty leave has been ${status.toLowerCase()}.`,
          icon: status === "Approved" ? "success" : "error",
          confirmButtonColor: status === "Approved" ? "#22c55e" : "#ef4444",
        });
        setRemarks("");
        setSelectedLeave(null); // Return to list view automatically on mobile
        fetchLeaves(); // Refresh the list
      }
    } catch (err) {
      Swal.fire("Error", "Action failed. Please try again.", "error");
    }
  };

  return (
    <div className="leave-review-wrapper animate-fade-in">
      <div
        className={`leave-split-layout ${selectedLeave ? "viewing-details" : "viewing-list"}`}
      >
        {/* --- LEFT PANEL: THE QUEUE --- */}
        <div className="leave-panel-left glass-card">
          <div className="panel-header-sleek">
            <div className="header-title">
              <FaClipboardList className="header-icon-primary" />
              <div>
                <h3>Faculty Requests</h3>
                <p>
                  {applications.filter((a) => a.status === "Pending").length}{" "}
                  Pending
                </p>
              </div>
            </div>
          </div>

          <div className="leave-scroll-area">
            {applications.filter((a) => a.status === "Pending").length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "20px",
                  color: "#94a3b8",
                }}
              >
                No pending requests.
              </div>
            ) : (
              applications
                .filter((a) => a.status === "Pending")
                .map((leave) => (
                  <div
                    key={leave.id}
                    className={`leave-mini-card ${selectedLeave?.id === leave.id ? "active-leave" : ""}`}
                    onClick={() => setSelectedLeave(leave)}
                  >
                    <div className="mini-card-info">
                      <span className="student-name-tag">
                        ID: {leave.faculty_id}
                      </span>
                      <span className="reason-snippet">{leave.reason}</span>

                      {/* 👈 NEW: Visual indicator if they attached a file */}
                      {leave.attachment && (
                        <span className="attachment-indicator-dot">
                          📎 Proof Attached
                        </span>
                      )}
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* --- RIGHT PANEL: THE WORKSTATION --- */}
        <div className="leave-panel-right glass-card">
          {selectedLeave ? (
            <div className="review-workspace animate-pop-in">
              <div className="workspace-scroll-content">
                <button
                  className="mobile-back-btn no-print"
                  style={{ display: "none" }}
                  onClick={() => setSelectedLeave(null)}
                >
                  <FaArrowLeft /> Back to List
                </button>

                <div className="review-details-grid">
                  <div className="detail-item">
                    <label>
                      <FaUserTie /> Faculty ID
                    </label>
                    <p>{selectedLeave.faculty_id}</p>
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
                  <label>Reason for Leave</label>
                  <div className="reason-text-box">{selectedLeave.reason}</div>
                </div>

                {/* --- 🛑 NEW: THE ATTACHMENT SECTION --- */}
                <div className="detail-item">
                  <label>
                    <FaFileAlt /> Supporting Document
                  </label>
                  {selectedLeave.attachment ? (
                    <div className="attachment-review-box">
                      <div className="file-preview-info">
                        <FaFileAlt className="file-icon" />
                        <span>Document Provided</span>
                      </div>
                      <a
                        href={`http://localhost:5000/uploads/leaves/${selectedLeave.attachment}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-view-proof"
                      >
                        <FaExternalLinkAlt /> View Document
                      </a>
                    </div>
                  ) : (
                    <div className="no-attachment-box">
                      No supporting document provided.
                    </div>
                  )}
                </div>

                <div className="remarks-area">
                  <label>
                    <FaCommentAlt /> Admin Feedback
                  </label>
                  <textarea
                    placeholder="Enter remarks (Required for rejection)..."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    rows="3"
                  />
                </div>
              </div>

              {/* 3. Sticky Bottom: Action Buttons */}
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
              <p>Choose a faculty request from the left to review.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyLeaveReview;
