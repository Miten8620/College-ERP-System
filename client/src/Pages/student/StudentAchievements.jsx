import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaCloudUploadAlt,
  FaHistory,
  FaCheckCircle,
  FaClock,
  FaTimesCircle,
} from "react-icons/fa";
import "./StudentAchievements.css";

const StudentAchievements = () => {
  const [history, setHistory] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    category: "Technical",
    level: "College",
    file: null,
  });

  const enrollmentNo = localStorage.getItem("enrollment_no"); // Student's ID

  const fetchHistory = async () => {
    try {
      const res = await API.get(`/student/achievement-history/${enrollmentNo}`);
      if (res.data.success) {
        setHistory(res.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch history");
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleFileChange = (e) => {
    setFormData({ ...formData, file: e.target.files[0] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.file) {
      return Swal.fire(
        "Required",
        "Please attach your certificate proof.",
        "warning",
      );
    }

    // Must use FormData to send files!
    const data = new FormData();
    data.append("enrollment_no", enrollmentNo);
    data.append("title", formData.title);
    data.append("category", formData.category);
    data.append("level", formData.level);
    data.append("proof_document", formData.file);

    try {
      const res = await API.post("/student/upload-achievement", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        Swal.fire("Success!", "Sent to HOD for verification.", "success");
        setFormData({
          title: "",
          category: "Technical",
          level: "College",
          file: null,
        });
        document.getElementById("file-upload").value = ""; // Clear file input
        fetchHistory(); // Refresh the list on the right
      }
    } catch (err) {
      Swal.fire("Error", "Failed to upload document.", "error");
    }
  };

  const getStatusIcon = (status) => {
    if (status === "Verified")
      return <FaCheckCircle className="status-icon verified" />;
    if (status === "Rejected")
      return <FaTimesCircle className="status-icon rejected" />;
    return <FaClock className="status-icon pending" />;
  };

  return (
    <div className="student-achieve-wrapper animate-fade-in">
      <div className="achieve-split-layout">
        {/* --- LEFT: UPLOAD FORM --- */}
        <div className="achieve-form-card glass-card">
          <div className="card-header">
            <h3>
              <FaCloudUploadAlt /> Submit Achievement
            </h3>
            <p>Upload your certificates to feature on the Hall of Fame.</p>
          </div>

          <form onSubmit={handleSubmit} className="upload-form">
            <div className="input-group">
              <label>Achievement Title</label>
              <input
                type="text"
                required
                placeholder="e.g. 1st Prize Smart India Hackathon"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                >
                  <option value="Technical">Technical</option>
                  <option value="Sports">Sports</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Academic">Academic Paper/Publication</option>
                </select>
              </div>

              <div className="input-group">
                <label>Level</label>
                <select
                  value={formData.level}
                  onChange={(e) =>
                    setFormData({ ...formData, level: e.target.value })
                  }
                >
                  <option value="College">College Level</option>
                  <option value="State">State Level</option>
                  <option value="National">National Level</option>
                  <option value="International">International Level</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>Upload Proof (PDF/Image)</label>
              <input
                id="file-upload"
                type="file"
                accept=".pdf, .jpg, .jpeg, .png"
                required
                onChange={handleFileChange}
                className="file-input"
              />
            </div>

            <button type="submit" className="btn-upload-submit">
              Submit for Verification
            </button>
          </form>
        </div>

        {/* --- RIGHT: TRACKING HISTORY --- */}
        <div className="achieve-history-card glass-card">
          <div className="card-header">
            <h3>
              <FaHistory /> Submission Tracker
            </h3>
            <p>Track the status of your uploaded certificates.</p>
          </div>

          <div className="history-scroll-area">
            {history.length === 0 ? (
              <p className="empty-text">
                You haven't submitted any achievements yet.
              </p>
            ) : (
              history.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-info">
                    <h4>{item.title}</h4>
                    <span className="history-meta">
                      {item.category} • {item.level}
                    </span>
                    {item.remarks && (
                      <p className="history-remarks">Remarks: {item.remarks}</p>
                    )}
                  </div>
                  <div className={`status-badge ${item.status.toLowerCase()}`}>
                    {getStatusIcon(item.status)}
                    {item.status}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAchievements;
