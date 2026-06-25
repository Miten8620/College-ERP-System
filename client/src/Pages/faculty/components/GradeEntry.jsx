import React, { useEffect, useState } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import "./GradeEntry.css";
import {
  FaGraduationCap,
  FaSave,
  FaChartLine,
  FaBook,
  FaHashtag,
  FaLayerGroup,
} from "react-icons/fa";

const GradeEntry = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // --- NEW GLOBAL STATES ---
  const [subjectName, setSubjectName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [semester, setSemester] = useState("");

  const [marks, setMarks] = useState({
    mid_sem: "",
    viva: "",
    submission: "",
    end_sem: "",
  });

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await API.get("faculty/students-list");
        if (res.data.success) {
          setStudents(res.data.data);
        }
      } catch (err) {
        console.error("Fetch Error:", err.response?.data || err.message);
      }
    };
    fetchStudents();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();

    // 🛑 VALIDATION: Ensure Subject and Semester are set
    if (!subjectName || !subjectId || !semester) {
      return Swal.fire(
        "Missing Details",
        "Please set the Subject Name, ID, and Semester at the top.",
        "warning",
      );
    }

    try {
      const res = await API.post("/faculty/enter-grades", {
        enrollment_no: selectedStudent.enrollment_no,
        subject_name: subjectName, // 👈 Pushing the proof
        subject_id: subjectId, // 👈 Pushing the proof
        semester: semester, // 👈 Pushing the proof
        ...marks,
      });

      if (res.data.success) {
        Swal.fire(
          "Grades Verified",
          `Results for ${selectedStudent.full_name} pushed to ${subjectId}`,
          "success",
        );
        // Reset student-specific marks but keep the Subject/Semester for the next student
        setMarks({ mid_sem: "", viva: "", submission: "", end_sem: "" });
        setSelectedStudent(null);
      }
    } catch (err) {
      Swal.fire("Error", "Could not verify academic record", "error");
    }
  };

  return (
    <div className="split-layout-container">
      {/* LEFT PANEL: INPUT FORM */}
      <div className="layout-panel-left">
        <div className="panel-header">
          <h3>
            <FaGraduationCap /> Grade Entry Unit
          </h3>
          <p>Finalize subject scores for official transcripts.</p>
        </div>

        {/* --- GLOBAL SUBJECT/SEM CONTEXT --- */}
        <div className="global-context-section">
          <div className="input-group">
            <label>
              <FaBook /> Subject Name
            </label>
            <input
              type="text"
              placeholder="e.g. Data Structures"
              value={subjectName}
              onChange={(e) => setSubjectName(e.target.value)}
            />
          </div>
          <div className="input-group-row">
            <div className="input-group">
              <label>
                <FaHashtag /> Subject Code
              </label>
              <input
                type="text"
                placeholder="e.g. CE401"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
              />
            </div>
            <div className="input-group">
              <label>
                <FaLayerGroup /> Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              >
                <option value="">Select</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                  <option key={num} value={num}>
                    Sem {num}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="divider-line"></div>

        {selectedStudent ? (
          <form className="minimal-vertical-form" onSubmit={handleSave}>
            <div className="active-student-badge">
              Entry for: <strong>{selectedStudent.full_name}</strong>
            </div>

            <div className="date-input-row">
              <div className="input-group">
                <label>Mid-Sem (30)</label>
                <input
                  type="number"
                  max="30"
                  value={marks.mid_sem}
                  onChange={(e) =>
                    setMarks({ ...marks, mid_sem: e.target.value })
                  }
                  required
                />
              </div>
              <div className="input-group">
                <label>Viva (20)</label>
                <input
                  type="number"
                  max="20"
                  value={marks.viva}
                  onChange={(e) => setMarks({ ...marks, viva: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="date-input-row">
              <div className="input-group">
                <label>Submission (20)</label>
                <input
                  type="number"
                  max="20"
                  value={marks.submission}
                  onChange={(e) =>
                    setMarks({ ...marks, submission: e.target.value })
                  }
                  required
                />
              </div>
              <div className="input-group">
                <label>End-Sem (30)</label>
                <input
                  type="number"
                  max="30"
                  value={marks.end_sem}
                  onChange={(e) =>
                    setMarks({ ...marks, end_sem: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <button type="submit" className="black-action-btn">
              <FaSave /> Push Result to Dashboard
            </button>
          </form>
        ) : (
          <p className="no-data-text">
            Select a student from the Class List to begin entry.
          </p>
        )}
      </div>

      {/* RIGHT PANEL: STUDENT LIST */}
      <div className="layout-panel-right">
        <div className="panel-header">
          <h3>
            <FaChartLine /> Class List
          </h3>
          <p>Total Students: {students.length}</p>
        </div>
        <div className="history-list-wrapper">
          {students.map((student) => (
            <div
              key={student.enrollment_no}
              className={`history-item-row ${selectedStudent?.enrollment_no === student.enrollment_no ? "active-row" : ""}`}
              onClick={() => setSelectedStudent(student)}
            >
              <div className="history-item-details">
                <span className="history-item-title">{student.full_name}</span>
                <span className="history-item-date">
                  ID: {student.enrollment_no}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GradeEntry;
