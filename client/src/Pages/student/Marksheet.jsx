import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import {
  FaGraduationCap,
  FaPrint,
  FaUniversity,
  FaClock,
  FaFileAlt,
} from "react-icons/fa";
import "./Marksheet.css";

const Marksheet = () => {
  const [gradeData, setGradeData] = useState([]);
  const [spi, setSpi] = useState("0.00");
  const [loading, setLoading] = useState(true);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    API.get("/student/marksheet-data")
      .then((res) => {
        const validData = (res.data.data || []).filter(
          (item) => item.subject_id,
        );
        setGradeData(validData);
        setSpi(res.data.spi || "0.00");
        if (res.data.isExpired) setIsExpired(true);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Verifying Academic Credentials...</p>
      </div>
    );

  if (isExpired)
    return (
      <div className="expired-notice-wrapper">
        <div className="feature-card expired-card">
          <FaClock className="expired-icon" />
          <h3>Availability Period Over</h3>
          <p>
            This transcript is no longer available for digital download. Please
            contact the Examination Cell.
          </p>
        </div>
      </div>
    );

  return (
    <div className="ms-viewport-wrapper animate-fade-in">
      <div className="ms-document-area">
        {/* 🛑 THE MASTER FRAME CONTAINER */}
        <div className="attendance-style-outer-card">
          {/* --- 1. HEADER (Moved inside the frame) --- */}
          <div className="student-internal-header no-print">
            <div className="student-header-left">
              <h2>
                <FaGraduationCap /> My Marksheet
              </h2>
              <p>Official academic transcript and semester performance.</p>
            </div>
            <div className="student-header-right">
              <button className="pro-print-btn" onClick={() => window.print()}>
                <FaPrint /> <span>Print Record</span>
              </button>
            </div>
          </div>

          <hr className="header-divider no-print" />

          {/* --- 2. THE PRINTABLE DOCUMENT (Your Original Structure) --- */}
          <div className="marksheet-printable-document">
            <header className="ms-official-header">
              <div className="ms-branding">
                <FaUniversity className="ms-logo-icon" />
                <div className="ms-branding-text">
                  <h1>Sardar Patel College of Engineering</h1>
                  <p>Autonomous Institute | Academic Record Section</p>
                </div>
              </div>
              <div className="ms-result-label">OFFICIAL SEMESTER RESULT</div>
            </header>

            <div className="ms-table-wrapper">
              <table className="ms-main-table">
                <thead>
                  <tr>
                    <th>Subject Details</th>
                    <th>Mid</th>
                    <th>Viva</th>
                    <th>Term</th>
                    <th>End</th>
                    <th>Total</th>
                    <th>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {gradeData.map((s, i) => (
                    <tr key={i}>
                      <td data-label="Subject" className="sub-detail-cell">
                        <strong>{s.subject_id}</strong>
                        <span>{s.subject_name}</span>
                      </td>
                      <td data-label="MID">{s.mid_sem}</td>
                      <td data-label="VIVA">{s.viva}</td>
                      <td data-label="TERM">{s.submission}</td>
                      <td data-label="END">{s.end_sem}</td>
                      <td data-label="TOTAL" className="pro-bold-val">
                        {parseFloat(s.total_percentage).toFixed(2)}%
                      </td>
                      <td data-label="GRADE">
                        <span
                          className={`pro-pass-fail ${parseFloat(s.total_percentage) >= 40 ? "pass" : "fail"}`}
                        >
                          {parseFloat(s.total_percentage) >= 40
                            ? "PASS"
                            : "FAIL"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ms-footer-stats">
              <div className="spi-result-box">
                <span>Semester Performance Index (SPI):</span>
                <strong>{spi}</strong>
              </div>
              <div className="footer-auth">
                <p>Verified By: Examination Cell</p>
                <p>Issued: {new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Marksheet;
