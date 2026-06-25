import React, { useEffect, useState } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaCheck,
  FaTimes,
  FaUserClock,
  FaSearch,
  FaCalendarAlt,
  FaIdCard,
} from "react-icons/fa";
import "./FacultyAudit.css";

const FacultyAudit = () => {
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      const res = await API.get("/faculty/pending-profiles");
      setPendingList(res.data.data);
    } catch (err) {
      console.error("Audit fetch failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAudit = async (enrollment_no, status) => {
    let remarks = "";
    if (status === "Rejected") {
      const { value: text } = await Swal.fire({
        title: "Reason for Rejection",
        input: "textarea",
        inputPlaceholder: "e.g. Date of Birth mismatch with marksheet...",
        showCancelButton: true,
        confirmButtonColor: "#ef4444",
        confirmButtonText: "Confirm Rejection",
      });
      if (text) remarks = text;
      else return;
    }

    try {
      const res = await API.post("/faculty/audit-profile", {
        enrollment_no,
        status,
        remarks,
      });
      if (res.data.success) {
        Swal.fire("Success", `Student ${status} successfully.`, "success");
        fetchPending();
      }
    } catch (err) {
      Swal.fire("Error", "Action failed.", "error");
    }
  };

  const filteredList = pendingList.filter(
    (s) =>
      s.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.enrollment_no.includes(searchTerm),
  );

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Scanning Academic Identities...</p>
      </div>
    );

  return (
    <div className="faculty-audit-wrapper animate-fade-in">
      <div className="feature-card">
        {/* --- 1. UNIFIED STEADY HEADER --- */}
        <div className="faculty-internal-header">
          <div className="faculty-header-left">
            <h2>
              <FaUserClock /> Identity Verification
            </h2>
            <p>Reviewing pending student profile verification requests.</p>
          </div>
          <div className="faculty-header-right">
            <span className="pending-count-badge">
              {pendingList.length} Pending
            </span>
          </div>
        </div>

        {/* --- 2. CONTROLS SECTION --- */}
        <div className="audit-controls-row">
          <div className="search-box-modern">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by name or ID..."
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* --- 3. RESPONSIVE AUDIT TABLE --- */}
        <div className="table-responsive-wrapper audit-table-margin">
          <table className="audit-table">
            <thead>
              <tr>
                <th>Student Details</th>
                <th>Academic Info</th>
                <th>Contact</th>
                <th>Submission</th>
                <th style={{ textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredList.map((student) => (
                <tr key={student.enrollment_no} className="audit-row">
                  <td data-label="Student">
                    <div className="td-student">
                      <div className="mini-avatar">
                        {student.full_name.charAt(0)}
                      </div>
                      <div className="name-stack">
                        <p className="st-name">{student.full_name}</p>
                        <p className="st-id">ID: {student.enrollment_no}</p>
                      </div>
                    </div>
                  </td>
                  <td data-label="Academic">
                    <p className="st-dept">{student.department}</p>
                    <p className="st-sub">
                      Sem {student.semester} | {student.batch}
                    </p>
                  </td>
                  <td data-label="Contact">
                    <p className="st-email">{student.personal_email}</p>
                    <p className="st-phone">{student.phone}</p>
                  </td>
                  <td data-label="Date">
                    <span className="date-pill">
                      <FaCalendarAlt />{" "}
                      {new Date(student.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td data-label="Actions" className="audit-actions-cell">
                    <div className="action-group">
                      <button
                        className="btn-approve-chip"
                        onClick={() =>
                          handleAudit(student.enrollment_no, "Verified")
                        }
                      >
                        <FaCheck /> Verify
                      </button>
                      <button
                        className="btn-reject-chip"
                        onClick={() =>
                          handleAudit(student.enrollment_no, "Rejected")
                        }
                      >
                        <FaTimes /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredList.length === 0 && (
            <div className="empty-audit-state">
              <p>No pending verification requests found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FacultyAudit;
