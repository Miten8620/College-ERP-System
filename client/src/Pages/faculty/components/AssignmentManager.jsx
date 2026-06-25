import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import "./AssignmentManager.css";

import {
  FaCloudUploadAlt,
  FaTasks,
  FaRegClock,
  FaArrowRight,
  FaBook,
  FaBuilding,
  FaPaperclip,
} from "react-icons/fa";
import { Link } from "react-router-dom";

const AssignmentManager = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    deadline: "",
    subject_id: "",
    department: "Computer",
  });

  const fetchAssignments = async () => {
    try {
      const res = await API.get("/faculty/my-assignments");
      if (res.data.success) setAssignments(res.data.data);
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("deadline", formData.deadline);
    data.append("subject_id", formData.subject_id);
    data.append("department", formData.department);
    if (file) data.append("file", file);

    try {
      const res = await API.post("/faculty/post-assignment", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data.success) {
        Swal.fire({
          title: "Published!",
          text: "The assignment is now visible to students.",
          icon: "success",
          confirmButtonColor: "#4f46e5",
        });
        setFormData({
          title: "",
          description: "",
          deadline: "",
          subject_id: "",
          department: "Computer",
        });
        setFile(null);
        fetchAssignments();
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.error || "Submission failed",
        "error",
      );
    }
  };

  return (
    <div className="faculty-page-content-wrapper animate-fade-in">
      {/* --- 1. UNIFIED STEADY HEADER --- */}
      <div className="faculty-internal-header">
        <div className="faculty-header-right">
          <span className="pending-count-badge">
            {assignments.length} Active Tasks
          </span>
        </div>
      </div>

      <div className="split-layout-container">
        {/* LEFT PANEL: UPLOAD FORM */}
        <div className="feature-card">
          <div className="panel-internal-header">
            <h3>
              <FaCloudUploadAlt /> Post Assignment
            </h3>
          </div>
          <form className="pro-assignment-form" onSubmit={handlePost}>
            <div className="form-group">
              <label>Assignment Title</label>
              <input
                type="text"
                placeholder="e.g., Unit 1 Submission"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                required
              />
            </div>

            <div className="form-grid-row">
              <div className="form-group">
                <label>
                  <FaBook /> Subject ID
                </label>
                <input
                  type="text"
                  placeholder="CS101"
                  value={formData.subject_id}
                  onChange={(e) =>
                    setFormData({ ...formData, subject_id: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>
                  <FaRegClock /> Deadline
                </label>
                <input
                  type="datetime-local"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <FaBuilding /> Target Department
              </label>
              <select
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
              >
                <option value="Computer">Computer Engineering</option>
                <option value="Civil">Civil Engineering</option>
                <option value="Mechanical">Mechanical Engineering</option>
              </select>
            </div>

            <div className="form-group">
              <label>
                <FaPaperclip /> Attachment (.pdf, .doc)
              </label>
              <input
                type="file"
                className="file-input-pro"
                onChange={(e) => setFile(e.target.files[0])}
              />
            </div>

            <button type="submit" className="pro-submit-btn">
              Publish Task
            </button>
          </form>
        </div>

        {/* RIGHT PANEL: ACTIVE ASSIGNMENTS */}
        <div className="feature-card">
          <div className="panel-internal-header">
            <h3>
              <FaTasks /> Active Assignments
            </h3>
          </div>
          <div className="history-list-wrapper">
            {loading ? (
              <p className="sync-text">Syncing classroom data...</p>
            ) : assignments.length > 0 ? (
              assignments.map((asgn) => (
                <div key={asgn.assignment_id} className="history-item-row">
                  <div className="history-item-details">
                    <span className="history-item-title">{asgn.title}</span>
                    <span className="history-item-date">
                      <FaRegClock /> Due:{" "}
                      {new Date(asgn.deadline).toLocaleString()}
                    </span>
                  </div>
                  <div className="action-area-asgn">
                    <Link
                      to={`/faculty/submissions/${asgn.assignment_id}`}
                      className="pro-view-btn"
                    >
                      Verify <FaArrowRight />
                    </Link>
                    <span className="live-pill">Live</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state-small">
                No assignments posted yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentManager;
