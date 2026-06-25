import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import { FaCrown, FaStar, FaTrophy } from "react-icons/fa";
import "./HallOfFame.css"; // We can add the CSS for this later, just basic layout for now

const HallOfFame = () => {
  const [data, setData] = useState({ achievements: [], topScorers: [] });

  useEffect(() => {
    const fetchFameData = async () => {
      try {
        const res = await API.get("/student/hall-of-fame");
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error("Failed to load Hall of Fame");
      }
    };
    fetchFameData();
  }, []);

  return (
    <div className="animate-fade-in" style={{ padding: "20px" }}>
      <div style={{ textAlign: "center", marginBottom: "40px" }}>
        <h1>
          <FaCrown color="#fbbf24" /> Wall of Fame
        </h1>
        <p>Celebrating the outstanding achievements of our students.</p>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}
      >
        {/* Top Scorers Section */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <h3>
            <FaStar color="#fbbf24" /> Top Academic Scorers
          </h3>
          {data.topScorers.map((scorer, i) => (
            <div
              key={i}
              style={{ padding: "10px", borderBottom: "1px solid #eee" }}
            >
              <strong>
                #{i + 1} {scorer.full_name}
              </strong>{" "}
              - Sem {scorer.semester}
            </div>
          ))}
        </div>

        {/* Verified Achievements Section */}
        <div className="glass-card" style={{ padding: "20px" }}>
          <h3>
            <FaTrophy color="#fbbf24" /> Outstanding Achievements
          </h3>
          {data.achievements.map((item) => (
            <div
              key={item.id}
              style={{ padding: "10px", borderBottom: "1px solid #eee" }}
            >
              <strong>{item.title}</strong>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "#666" }}>
                By: {item.full_name} ({item.level} Level)
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HallOfFame;
