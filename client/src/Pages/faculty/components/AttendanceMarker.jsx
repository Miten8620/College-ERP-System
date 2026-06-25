import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaUsers,
  FaBook,
  FaSave,
  FaCalendarAlt,
  FaBuilding,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import "./AttendanceMarker.css";

const AttendanceMarker = () => {
  const [students, setStudents] = useState([]);
  const [dept, setDept] = useState(localStorage.getItem("department") || "");
  const [subjectId, setSubjectId] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [loading, setLoading] = useState(false);
  const [attendanceMap, setAttendanceMap] = useState({});

  // Dummy subjects - In a real app, you could fetch these
  const subjects = [
    { id: "CS501", name: "Compiler Design" },
    { id: "CS502", name: "Machine Learning" },
    { id: "CS503", name: "Cyber Security" },
    { id: "CS504", name: "Big Data" },
  ];

  const fetchStudents = async (selectedDept) => {
    if (!selectedDept) return;
    setLoading(true);
    try {
      const res = await API.get(
        `/faculty/students/${encodeURIComponent(selectedDept)}`,
      );
      const studentData = res.data.data;
      setStudents(studentData);

      const initialMap = {};
      studentData.forEach((s) => {
        initialMap[s.enrollment_no] = "Present";
      });
      setAttendanceMap(initialMap);
    } catch (err) {
      console.error("Fetch error:", err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dept) fetchStudents(dept);
  }, [dept]);

  const toggleStatus = (enrollNo) => {
    setAttendanceMap((prev) => ({
      ...prev,
      [enrollNo]: prev[enrollNo] === "Present" ? "Absent" : "Present",
    }));
  };

  const handleSaveAttendance = async () => {
    if (!subjectId)
      return Swal.fire("Required", "Please select a Subject", "warning");

    try {
      await API.post("/faculty/attendance", {
        subject_id: subjectId,
        records: attendanceMap,
        date: selectedDate,
        faculty_id: localStorage.getItem("userId"),
      });
      Swal.fire("Success", "Attendance recorded successfully!", "success");
    } catch (err) {
      Swal.fire("Error", "Failed to save attendance", "error");
    }
  };

  return (
    <div className="attendance-marker-wrapper animate-fade-in">
      <div className="attendance-style-outer-card">
        {/* --- MODERN HEADER & CONTROLS --- */}
        <div className="attendance-internal-header">
          <div className="attendance-header-left">
            <h2>
              <FaUsers /> Subject Attendance
            </h2>
            <p>Select subject and date to manage student presence.</p>
          </div>

          <div className="attendance-controls-group">
            {/* 🗓️ Date Picker */}
            <div className="sleek-control">
              <label>
                <FaCalendarAlt /> Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            {/* 📚 Subject Selector (Subject within ID logic) */}
            <div className="sleek-control">
              <label>
                <FaBook /> Subject
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
              >
                <option value="">Choose Subject</option>
                {subjects.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.id} - {sub.name}
                  </option>
                ))}
              </select>
            </div>

            {/* 🏢 Dept Selector */}
            <div className="sleek-control">
              <label>
                <FaBuilding /> Dept
              </label>
              <select value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="Computer Engineering">
                  Computer Engineering
                </option>
                <option value="IT">IT</option>
                <option value="Mechanical">Mechanical</option>
              </select>
            </div>
          </div>
        </div>

        <hr className="header-divider" />

        {loading ? (
          <div className="loader-container">
            <div className="loader"></div>
            <p>Fetching Student List...</p>
          </div>
        ) : (
          <div className="attendance-content-body">
            <div className="table-responsive-wrapper">
              <table className="pro-attendance-table">
                <thead>
                  <tr>
                    <th>Enrollment</th>
                    <th>Full Name</th>
                    <th>Current Status</th>
                    <th style={{ textAlign: "center" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr
                      key={s.enrollment_no}
                      className={
                        attendanceMap[s.enrollment_no] === "Absent"
                          ? "row-is-absent"
                          : ""
                      }
                    >
                      <td data-label="Enrollment">
                        <strong>{s.enrollment_no}</strong>
                      </td>
                      <td data-label="Name">{s.full_name}</td>
                      <td data-label="Status">
                        <span
                          className={`status-pill-modern ${attendanceMap[s.enrollment_no]?.toLowerCase()}`}
                        >
                          {attendanceMap[s.enrollment_no] === "Present" ? (
                            <FaCheckCircle />
                          ) : (
                            <FaTimesCircle />
                          )}
                          {attendanceMap[s.enrollment_no]}
                        </span>
                      </td>
                      <td data-label="Mark" className="mark-cell">
                        {/* 🛑 PREMIUM CUSTOM CHECKBOX */}
                        <label className="steady-checkbox">
                          <input
                            type="checkbox"
                            checked={
                              attendanceMap[s.enrollment_no] === "Present"
                            }
                            onChange={() => toggleStatus(s.enrollment_no)}
                          />
                          <span className="checkbox-box"></span>
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="attendance-actions-footer">
              <button
                className="save-btn-premium"
                onClick={handleSaveAttendance}
              >
                <FaSave /> Submit Attendance Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceMarker;
