import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import {
  FaPaperPlane,
  FaHistory,
  FaCommentDots,
  FaUserTie,
  FaChevronLeft,
  FaChevronRight,
  FaFileAlt, // Added for attachment icon
} from "react-icons/fa";
import Swal from "sweetalert2";
import "../../student/LeaveApp.css";

const FacultyLeaveApp = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const storedFacultyName = localStorage.getItem("userName");

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [formData, setFormData] = useState({
    faculty_id: storedFacultyName || "",
    reason: "",
    from_date: "",
    to_date: "",
    attachment: null,
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "attachment") {
      setFormData({ ...formData, attachment: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  useEffect(() => {
    console.log("THE ID LOADED FROM STORAGE IS:", storedFacultyName);
  }, [storedFacultyName]);

  const todayFormatted = new Date().toISOString().split("T")[0];

  const fetchLeaves = async () => {
    try {
      const res = await API.get(`/faculty/leave-status/${storedFacultyName}`);
      const allLeaves = res.data.data || [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const activeLeaves = [];
      const expiredLeaves = [];

      allLeaves.forEach((leave) => {
        const toDate = new Date(leave.to_date);
        if (toDate < today) {
          expiredLeaves.push(leave);
        } else {
          activeLeaves.push(leave);
        }
      });

      setLeaves(activeLeaves);

      expiredLeaves.forEach(async (expired) => {
        try {
          const leaveId = expired.id || expired.leave_id;
          if (leaveId) {
            await API.delete(`/faculty/delete-leave/${leaveId}`);
          }
        } catch (delErr) {
          console.error("Failed to clear expired leave:", delErr);
        }
      });
    } catch (err) {
      console.error("History Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (storedFacultyName) fetchLeaves();
  }, [storedFacultyName]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentLeaves = leaves.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(leaves.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newFrom = new Date(formData.from_date);
    const newTo = new Date(formData.to_date);

    if (newTo < newFrom) {
      return Swal.fire(
        "Invalid Date Range",
        "'To Date' cannot be earlier than 'From Date'.",
        "warning",
      );
    }

    const isOverlapping = leaves.some((leave) => {
      const existingFrom = new Date(leave.from_date);
      const existingTo = new Date(leave.to_date);
      return newFrom <= existingTo && newTo >= existingFrom;
    });

    if (isOverlapping) {
      return Swal.fire(
        "Overlap Detected!",
        "Existing leave active during these dates.",
        "error",
      );
    }

    // --- UPLOAD LOGIC: Use FormData for file support ---
    const finalFacultyName = localStorage.getItem("userName");
    const data = new FormData();
    data.append("faculty_id", finalFacultyName);
    data.append("reason", formData.reason);
    data.append("from_date", formData.from_date);
    data.append("to_date", formData.to_date);
    if (formData.attachment) {
      data.append("attachment", formData.attachment);
    }

    try {
      const response = await API.post("/faculty/apply-leave", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.data.success) {
        Swal.fire("Submitted!", "Sent to the Admin.", "success");
        setFormData({
          ...formData,
          reason: "",
          from_date: "",
          to_date: "",
          attachment: null,
        });
        fetchLeaves();
      }
    } catch (err) {
      Swal.fire("Error", "Could not submit request", "error");
    }
  };

  if (loading) return <div className="loader">Syncing...</div>;

  return (
    <div className="leave-main-wrapper animate-fade-in">
      <div className="attendance-style-outer-card">
        <div className="student-internal-header no-print">
          <div className="student-header-left">
            <h2>
              <FaUserTie /> Faculty Staff Leave
            </h2>
            <p>Submit official absence requests to the Administration.</p>
          </div>
          <div className="student-header-right">
            <span className="leave-count-badge">
              {leaves.length} Active Requests
            </span>
          </div>
        </div>

        <hr className="header-divider no-print" />

        <div className="leave-layout-grid">
          <div className="leave-form-container">
            <div className="panel-internal-header">
              <h3>
                <FaPaperPlane /> New Application
              </h3>
            </div>
            <form onSubmit={handleSubmit} className="minimal-vertical-form">
              <div className="form-group">
                <label>Reason for Absence</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Ex: Medical leave, Conference attendance..."
                  required
                />
              </div>
              <div className="form-grid-row">
                <div className="form-group">
                  <label>From Date</label>
                  <input
                    type="date"
                    name="from_date"
                    min={todayFormatted}
                    value={formData.from_date}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>To Date</label>
                  <input
                    type="date"
                    name="to_date"
                    min={formData.from_date || todayFormatted}
                    value={formData.to_date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* --- ATTACHMENT FIELD --- */}
              <div className="form-group">
                <label>Attachment / Proof (Optional)</label>
                <input
                  type="file"
                  name="attachment"
                  onChange={handleChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="file-input-field"
                />
              </div>

              <button type="submit" className="pro-submit-btn">
                Submit Request to Admin
              </button>
            </form>
          </div>

          <div className="leave-history-container">
            <div className="panel-internal-header">
              <h3>
                <FaHistory /> Request History
              </h3>
            </div>
            <div className="table-responsive-wrapper">
              <table className="pro-leave-table">
                <thead>
                  <tr>
                    <th>Details & Remarks</th>
                    <th style={{ textAlign: "right" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {currentLeaves.length > 0 ? (
                    currentLeaves.map((leave, idx) => (
                      <tr key={idx}>
                        <td data-label="Details">
                          <div className="reason-cell">
                            <strong className="mobile-bold-reason">
                              {leave.reason}
                            </strong>
                            <div className="date-subtext">
                              {new Date(leave.from_date).toLocaleDateString()} —{" "}
                              {new Date(leave.to_date).toLocaleDateString()}
                            </div>

                            {/* Show Attachment Icon if exists */}
                            {leave.attachment && (
                              <div className="attachment-indicator">
                                <FaFileAlt /> <small>Proof Attached</small>
                              </div>
                            )}

                            {leave.remarks && (
                              <div className="pro-remarks-box">
                                <FaCommentDots />{" "}
                                <span>Admin: {leave.remarks}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td data-label="Status" style={{ textAlign: "right" }}>
                          <span
                            className={`pro-status-tag ${(leave.status || "pending").toLowerCase()}`}
                          >
                            {leave.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="2"
                        style={{ textAlign: "center", padding: "40px" }}
                      >
                        No active records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination-wrapper no-print">
                <button
                  className="page-nav-btn"
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <FaChevronLeft />
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => paginate(i + 1)}
                    className={`page-num-btn ${currentPage === i + 1 ? "active" : ""}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  className="page-nav-btn"
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  <FaChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FacultyLeaveApp;
