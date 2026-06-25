// src/Pages/student/Materials.jsx
import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import {
  FaFilePdf,
  FaDownload,
  FaSearch,
  FaBookOpen,
  FaRegCalendarAlt,
} from "react-icons/fa";
import "./Materials.css";

const Materials = () => {
  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const res = await API.get("/student/materials");
        setMaterials(res.data.data || []);
        setLoading(false);
      } catch (err) {
        console.error("Materials Error:", err.message);
        setLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  const handleDownload = async (e, filePath, fileName) => {
    e.preventDefault();
    e.stopPropagation();
    if (!filePath) return;
    try {
      const response = await fetch(filePath);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${fileName || "learning-material"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      window.open(filePath, "_blank");
    }
  };

  const filteredMaterials = materials.filter((item) => {
    const subject = (item.subject || "").toLowerCase();
    const title = (item.title || "").toLowerCase();
    const search = searchTerm.toLowerCase();
    return subject.includes(search) || title.includes(search);
  });

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Opening SPCE Library...</p>
      </div>
    );

  return (
    <div className="materials-wrapper animate-fade-in">
      {/* 🛑 WIDER OUTER FRAME (Matched to Assignment width) */}
      <div className="attendance-style-outer-card">
        {/* --- 1. HEADER SECTION (Aligned to Assignment Screenshot) --- */}
        <div className="materials-header no-print">
          <div className="header-left">
            <h2>
              <FaBookOpen /> My Materials
            </h2>
            <p>Track your deadlines and manage classroom resources.</p>
          </div>

          <div className="header-center">
            <div className="search-box-modern">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search subject..."
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="header-right">
            <div className="resource-count-badge">
              {filteredMaterials.length} Assigned
            </div>
          </div>
        </div>

        {/* --- 2. THE WIDE GRID (Exact spacing as Assignment) --- */}
        <div className="materials-wide-grid">
          {filteredMaterials.length > 0 ? (
            filteredMaterials.map((file, idx) => (
              <div key={idx} className="material-card-assignment-style">
                {/* Left side accent line (Darker & bolder) */}
                <div className="card-left-accent"></div>

                <div className="card-content">
                  <div className="card-top-row">
                    <span className="subject-code">
                      {file.subject || "CS501"}
                    </span>
                    <span className="file-type-tag">PDF</span>
                  </div>

                  <h4 className="material-title">{file.title || "Untitled"}</h4>

                  <div className="card-bottom-row">
                    <div className="file-date">
                      <FaRegCalendarAlt className="date-icon" />
                      <span>{new Date().toLocaleDateString()}</span>
                    </div>

                    <div className="action-group">
                      <FaDownload className="mini-download-icon" />
                      <button
                        onClick={(e) =>
                          handleDownload(e, file.file_path, file.title)
                        }
                        className="assignment-style-download-btn"
                      >
                        Download
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-placeholder">
              <p>No resources found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Materials;
