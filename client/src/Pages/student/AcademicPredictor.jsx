import React, { useState } from "react";
import axios from "axios";

import Swal from "sweetalert2";
import { FaRobot, FaChartLine, FaBullseye } from "react-icons/fa"; // 👈 Already imported correctly now

const AcademicPredictor = () => {
  const [loading, setLoading] = useState(false);

  const handlePredict = async () => {
    setLoading(true);
    try {
      // 🛑 CHANGE: Use the full URL of your backend server
      // Replace 5000 with whatever port your Node.js server is running on
      const response = await axios.get(
        "http://localhost:5000/api/student/predict-performance",
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        },
      );
      // 🛑 DEBUGGING: Log this to see the structure in your console!
      console.log("Full Server Response:", response.data);

      // Check if data exists before destructuring
      if (!response.data || !response.data.data) {
        throw new Error("Data structure mismatch from server");
      }

      const {
        predicted_score,
        recommendation,
        theme_color,
        attendance_impact,
      } = response.data.data;

      Swal.fire({
        title:
          '<span style="font-family:Plus Jakarta Sans; font-weight:700;">AI Performance Insight</span>',
        html: `
                <div style="text-align: center; font-family: Plus Jakarta Sans, sans-serif;">
                    <div style="font-size: 3rem; font-weight: 800; color: ${theme_color}; margin-bottom: 10px;">
                        ${predicted_score}%
                    </div>
                    <p style="font-size: 1.1rem; color: #555;">Predicted Final Result</p>
                    <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 12px; border-left: 5px solid ${theme_color}">
                        <p style="margin: 0; font-weight: 600; color: #333;">Recommendation:</p>
                        <p style="margin: 5px 0 0; color: #666;">${recommendation}</p>
                    </div>
                </div>
            `,
        confirmButtonText: "Got it!",
        confirmButtonColor: "#4A90E2",
      });
    } catch (error) {
      console.error("AI Error:", error);
      Swal.fire(
        "Technical Error",
        "The AI Engine sent back an unexpected data format.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={cardStyle}>
      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <div style={iconBoxStyle}>
          {/* 🛑 CHANGED: Swapped Cpu for FaRobot */}
          <FaRobot size={24} color="#4A90E2" />
        </div>
        <div>
          <h3
            style={{
              margin: 0,
              fontSize: "1.2rem",
              fontFamily: "Plus Jakarta Sans",
            }}
          >
            Academic AI Predictor
          </h3>
          <p style={{ margin: 0, color: "#666", fontSize: "0.85rem" }}>
            Phase 2: Advanced Forecasting
          </p>
        </div>
      </div>
      <button onClick={handlePredict} disabled={loading} style={buttonStyle}>
        {loading ? "Analyzing Trends..." : "Check My Prediction"}
      </button>
    </div>
  );
};

// Steady UI Styles
const cardStyle = {
  background: "#fff",
  padding: "24px",
  borderRadius: "16px",
  boxShadow: "0 4px 20px rgba(0,0,0,0.05)",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  fontFamily: "Plus Jakarta Sans, sans-serif",
  border: "1px solid #f0f0f0",
};

const iconBoxStyle = {
  background: "#EBF4FF",
  padding: "12px",
  borderRadius: "12px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const buttonStyle = {
  marginTop: "20px",
  padding: "12px",
  background: "#4A90E2",
  color: "#fff",
  border: "none",
  borderRadius: "8px",
  fontWeight: "600",
  cursor: "pointer",
  transition: "0.3s",
};

export default AcademicPredictor;
