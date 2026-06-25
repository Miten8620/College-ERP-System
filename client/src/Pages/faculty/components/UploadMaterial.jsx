// src/Pages/faculty/components/UploadMaterial.jsx

import React, { useState } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import {
  FaCloudUploadAlt,
  FaBook,
  FaParagraph,
  FaFilePdf,
} from "react-icons/fa";
import "./UploadMaterial.css";

const UploadMaterial = () => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData();
    formData.append("material_file", file);
    formData.append("title", title);
    formData.append("subject", subjectId);
    formData.append("description", description);

    try {
      await API.post("/faculty/upload-material", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      Swal.fire("Success", "Material uploaded and published!", "success");
      // Clear form
      setFile(null);
      e.target.reset();
    } catch (err) {
      Swal.fire("Error", "Upload failed. Check file size or type.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container glass-morphic">
      <div className="upload-header">
        <h3>
          <FaCloudUploadAlt /> Upload Study Material
        </h3>
        <p>Files will be accessible to students in the Library section.</p>
      </div>

      <form onSubmit={handleUpload} className="upload-form-modern">
        <div className="input-group-stack">
          <label className="form-label">Material Title</label>
          <input
            type="text"
            placeholder="e.g. React Hooks Guide"
            onChange={(e) => setTitle(e.target.value)}
            className="modern-field"
            required
          />
        </div>

        <div className="input-group-stack">
          <label className="form-label">Subject ID</label>
          <input
            type="text"
            placeholder="e.g. CS501"
            onChange={(e) => setSubjectId(e.target.value)}
            className="modern-field"
            required
          />
        </div>

        <div className="input-group-stack">
          <label className="form-label">Description (Optional)</label>
          <textarea
            placeholder="Provide details about this resource..."
            onChange={(e) => setDescription(e.target.value)}
            className="modern-textarea"
            rows="3"
          />
        </div>

        <div className="file-upload-zone">
          <label htmlFor="file-input" className="file-label">
            <FaFilePdf className="pdf-upload-icon" />
            <span>{file ? file.name : "Tap to select PDF Material"}</span>
          </label>
          <input
            id="file-input"
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ display: "none" }}
            required
          />
        </div>

        <button type="submit" className="publish-btn" disabled={loading}>
          {loading ? "Uploading..." : "Publish to Students"}
        </button>
      </form>
    </div>
  );
};

export default UploadMaterial;
