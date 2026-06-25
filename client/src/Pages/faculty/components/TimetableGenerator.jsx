import React, { useState } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaMagic,
  FaUniversity,
  FaLayerGroup,
  FaRobot,
  FaCheckCircle,
} from "react-icons/fa";
import "./TimetableGenerator.css";

const TimetableGenerator = () => {
  const [dept, setDept] = useState("Computer Engineering");
  const [sem, setSem] = useState("1");

  const handleAutonomousGenerate = async (e) => {
    e.preventDefault();

    try {
      Swal.fire({
        title: "AI Brain Active",
        text: "Analyzing syllabus credits and optimizing laboratory slot pairings...",
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading();
        },
      });

      const response = await API.post("/faculty/timetable/generate", {
        department: dept,
        semester: sem,
      });

      if (response.data.success) {
        Swal.fire({
          icon: "success",
          title: "Brilliant!",
          text: "Double-slot Labs and Lectures have been autonomously synchronized.",
          confirmButtonColor: "#4f46e5",
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Optimization Error",
        text: error.response?.data?.message || "Constraint conflict detected.",
      });
    }
  };

  return (
    <div className="ai-generator-wrapper animate-fade-in">
      <div className="glass-panel">
        <div className="panel-header">
          <div className="icon-badge">
            <FaRobot />
          </div>
          <div className="header-text">
            <h2>Autonomous AI Scheduler</h2>
            <p>Syllabus-driven heuristic engine for clash-free planning</p>
          </div>
        </div>

        <div className="generator-body">
          <div className="config-grid">
            <div className="config-card">
              <label>
                <FaUniversity /> Targeted Department
              </label>
              <select value={dept} onChange={(e) => setDept(e.target.value)}>
                <option value="Computer Engineering">
                  Computer Engineering
                </option>
                <option value="IT">IT Engineering</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
              </select>
            </div>

            <div className="config-card">
              <label>
                <FaLayerGroup /> Current Semester
              </label>
              <select value={sem} onChange={(e) => setSem(e.target.value)}>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ai-insight-box">
            <h4>
              <FaMagic /> AI Engine Readiness
            </h4>
            <ul>
              <li>
                <FaCheckCircle className="check-icon" /> Automated
                Credit-to-Lecture mapping detected.
              </li>
              <li>
                <FaCheckCircle className="check-icon" /> 2-Hour Laboratory
                slot-pairing logic enabled.
              </li>
              <li>
                <FaCheckCircle className="check-icon" /> Faculty & Room clash
                prevention active.
              </li>
            </ul>
          </div>

          <button onClick={handleAutonomousGenerate} className="master-gen-btn">
            <FaMagic /> Generate Master Timetable
          </button>
        </div>
      </div>
    </div>
  );
};

export default TimetableGenerator;
