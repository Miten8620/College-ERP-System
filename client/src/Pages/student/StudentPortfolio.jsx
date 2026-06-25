import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import { FaGraduationCap, FaMedal } from "react-icons/fa";
import "./StudentPortfolio.css"; // 👈 Now importing the CSS!

const StudentPortfolio = () => {
  const [portfolioData, setPortfolioData] = useState({
    marks: [],
    achievements: [],
  });
  const [loading, setLoading] = useState(true);

  const enrollmentNo = localStorage.getItem("userName");

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const res = await API.get(`/student/my-portfolio/${enrollmentNo}`);
        if (res.data.success) {
          setPortfolioData(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load portfolio", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, [enrollmentNo]);

  if (loading) return <div>Loading your academic records...</div>;

  return (
    <div className="portfolio-embedded-container" style={{ marginTop: "30px" }}>
      <h3 style={{ borderBottom: "2px solid #e2e8f0", paddingBottom: "10px" }}>
        <FaGraduationCap /> My Academic & Extra-Curricular Portfolio
      </h3>

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginTop: "20px",
          flexWrap: "wrap",
        }}
      >
        {/* --- LEFT: MARKS --- */}
        <div
          style={{
            flex: "1",
            minWidth: "300px",
            background: "#f8fafc",
            padding: "20px",
            borderRadius: "12px",
          }}
        >
          <h4>Official Results</h4>
          {portfolioData.marks.length === 0 ? (
            <p>No results published yet.</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {portfolioData.marks.map((mark) => (
                <li
                  key={mark.id}
                  style={{ padding: "10px", borderBottom: "1px solid #cbd5e1" }}
                >
                  <strong>Sem {mark.semester}:</strong> {mark.subject_name} -{" "}
                  {mark.marks_obtained}/{mark.total_marks}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* --- RIGHT: VERIFIED ACHIEVEMENTS --- */}
        <div
          style={{
            flex: "1",
            minWidth: "300px",
            background: "#f8fafc",
            padding: "20px",
            borderRadius: "12px",
          }}
        >
          <h4>Verified Achievements</h4>
          {portfolioData.achievements.length === 0 ? (
            <p>No verified achievements yet.</p>
          ) : (
            <ul style={{ listStyle: "none", padding: 0 }}>
              {portfolioData.achievements.map((achieve) => (
                <li
                  key={achieve.id}
                  style={{
                    padding: "10px",
                    borderBottom: "1px solid #cbd5e1",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                  }}
                >
                  <FaMedal color="#fbbf24" />
                  <span>
                    <strong>{achieve.title}</strong> ({achieve.level})
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentPortfolio;
