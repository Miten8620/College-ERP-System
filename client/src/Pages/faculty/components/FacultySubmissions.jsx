// src/Pages/faculty/components/FacultySubmissions.jsx

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2"; // Swapping alert for a better mobile UI
import {
  FaUserGraduate,
  FaFilePdf,
  FaArrowLeft,
  FaStar,
  FaCalendarAlt,
} from "react-icons/fa";
import "./FacultySubmissions.css";

const FacultySubmissions = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSubmissions = async () => {
    try {
      const res = await API.get(`/faculty/assignment-submissions/${id}`);
      setSubmissions(res.data.data || []);
    } catch (err) {
      console.error("Error loading submissions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [id]);

  const handleGrade = async (subId, studentName) => {
    const { value: marks } = await Swal.fire({
      title: `Grading: ${studentName}`,
      input: "number",
      inputLabel: "Enter Marks (0-100)",
      inputPlaceholder: "Enter score...",
      showCancelButton: true,
      confirmButtonColor: "#1e293b",
      inputValidator: (value) => {
        if (!value || value < 0 || value > 100) {
          return "Please enter a valid score between 0 and 100";
        }
      },
    });

    if (marks) {
      try {
        await API.post("/faculty/grade-submission", {
          submission_id: subId,
          marks: marks,
        });
        Swal.fire("Success", "Grade saved successfully!", "success");
        fetchSubmissions(); // Refresh data without full page reload
      } catch (err) {
        Swal.fire("Error", "Failed to save grade.", "error");
      }
    }
  };

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Loading student submissions...</p>
      </div>
    );

  return (
    <div className="submissions-panel">
      <div className="sub-header-modern">
        <button onClick={() => navigate(-1)} className="back-btn">
          <FaArrowLeft /> Back
        </button>
        <h2>Submissions: Assignment #{id}</h2>
      </div>

      <div className="table-responsive-wrapper">
        <table className="modern-table">
          <thead>
            <tr>
              <th>Student Details</th>
              <th className="hide-mobile">Date</th>
              <th>Preview</th>
              <th>Grade</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 ? (
              <tr>
                <td colSpan="5" className="empty-row">
                  No submissions found yet.
                </td>
              </tr>
            ) : (
              submissions.map((sub) => (
                <tr key={sub.submission_id}>
                  <td>
                    <div className="student-info-cell">
                      <FaUserGraduate className="user-icon" />
                      <div className="student-text">
                        <strong>{sub.full_name}</strong>
                        <span className="enroll-subtext">
                          {sub.enrollment_no}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="hide-mobile">
                    <span className="date-badge">
                      <FaCalendarAlt />{" "}
                      {new Date(sub.submitted_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <a
                      href={`http://localhost:5000/${sub.file_path}`}
                      target="_blank"
                      rel="noreferrer"
                      className="pdf-view-btn"
                    >
                      <FaFilePdf /> <span className="hide-mobile">View</span>
                    </a>
                  </td>
                  <td className="marks-badge">
                    {sub.marks ? (
                      <span className="graded">{sub.marks}/100</span>
                    ) : (
                      <span className="not-graded">--/100</span>
                    )}
                  </td>
                  <td>
                    <button
                      className="grade-btn"
                      onClick={() =>
                        handleGrade(sub.submission_id, sub.full_name)
                      }
                    >
                      <FaStar /> <span className="hide-mobile">Grade</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FacultySubmissions;
