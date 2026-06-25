import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import {
  FaTasks,
  FaClock,
  FaDownload,
  FaExclamationTriangle,
  FaCheckCircle,
} from "react-icons/fa";
import "./Assignments.css";

const Assignments = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = async () => {
    try {
      const res = await API.get("/student/assignments/all");
      setTasks(res.data.data || []);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleFileUpload = async (e, assignmentId) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("submission_file", file);
    formData.append("enrollment_no", localStorage.getItem("enrollment_no"));
    formData.append("assignment_id", assignmentId);

    try {
      setLoading(true);
      await API.post("/student/submit-assignment", formData);
      alert("Assignment submitted successfully!");
      fetchTasks();
    } catch (err) {
      alert(
        "Submission failed: " + (err.response?.data?.message || err.message),
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatus = (deadline) => {
    const hoursLeft = (new Date(deadline) - new Date()) / (1000 * 60 * 60);
    if (hoursLeft < 0) return { label: "Overdue", class: "overdue" };
    if (hoursLeft <= 24) return { label: "Due Soon", class: "urgent" };
    return { label: "Pending", class: "pending" };
  };

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Syncing Classroom Data...</p>
      </div>
    );

  return (
    <div className="assignments-modern-container animate-fade-in">
      {/* 👈 WRAPPED IN FEATURE CARD TO KEEP IT STEADY */}
      <div className="feature-card">
        {/* --- 1. UNIFIED STEADY HEADER --- */}
        <div className="student-internal-header">
          <div className="student-header-left">
            <h2>
              <FaTasks /> My Assignments
            </h2>
            <p>Track your deadlines and manage classroom submissions.</p>
          </div>
          <div className="student-header-right">
            <span className="badge-total">{tasks.length} Assigned</span>
          </div>
        </div>

        {/* --- 2. ASSIGNMENT CONTENT --- */}
        {tasks.length === 0 ? (
          <div className="no-tasks-placeholder">
            <p>No assignments found. Stay tuned for updates from faculty!</p>
          </div>
        ) : (
          <div className="assignment-grid">
            {tasks.map((task) => {
              const status = getStatus(task.deadline);
              const isSubmitted = task.submission_status === "Submitted";

              return (
                <div
                  key={task.assignment_id}
                  className={`task-card ${isSubmitted ? "done" : status.class}`}
                >
                  <div className="card-top">
                    <span className="subject-code">{task.subject_id}</span>
                    <span
                      className={`status-pill ${isSubmitted ? "done" : status.class}`}
                    >
                      {isSubmitted ? (
                        <FaCheckCircle />
                      ) : (
                        status.class === "urgent" && <FaExclamationTriangle />
                      )}
                      {isSubmitted ? "Completed" : status.label}
                    </span>
                  </div>

                  <h4>{task.title}</h4>
                  <p>{task.description}</p>

                  <div className="card-footer">
                    <div className="due-info">
                      <FaClock /> {new Date(task.deadline).toLocaleDateString()}
                    </div>
                    <div className="action-btns">
                      {task.file_path && (
                        <a
                          href={`http://localhost:5000/${task.file_path}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-download-icon"
                          title="Download Question"
                        >
                          <FaDownload />
                        </a>
                      )}

                      <input
                        type="file"
                        id={`file-upload-${task.assignment_id}`}
                        style={{ display: "none" }}
                        onChange={(e) =>
                          handleFileUpload(e, task.assignment_id)
                        }
                        accept=".pdf,.doc,.docx"
                      />

                      <button
                        className="btn-submit"
                        disabled={isSubmitted}
                        onClick={() =>
                          document
                            .getElementById(`file-upload-${task.assignment_id}`)
                            .click()
                        }
                      >
                        {isSubmitted ? "Submitted" : "Upload"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Assignments;
