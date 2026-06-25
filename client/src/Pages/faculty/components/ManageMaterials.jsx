// src/Pages/faculty/components/ManageMaterials.jsx

import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import Swal from "sweetalert2";
import { FaTrash, FaFilePdf, FaEye, FaCalendarAlt } from "react-icons/fa";
import "./ManageMaterials.css";

const ManageMaterials = () => {
  const [materials, setMaterials] = useState([]);

  const fetchMaterials = async () => {
    try {
      const res = await API.get("/faculty/my-materials");
      setMaterials(res.data.data || []);
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleDelete = (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Students will no longer be able to access this file!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete it!",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await API.delete(`/faculty/material/${id}`);
          fetchMaterials();
          Swal.fire("Deleted!", "Material removed.", "success");
        } catch (err) {
          Swal.fire("Error", "Failed to delete file.", "error");
        }
      }
    });
  };

  return (
    <div className="manage-materials-card glass-morphic">
      <div className="card-header">
        <h3>Your Published Materials</h3>
      </div>

      {/* Wrapper for horizontal scroll on mobile */}
      <div className="table-responsive-wrapper">
        <table className="management-table">
          <thead>
            <tr>
              <th>Subject & Topic</th>
              <th className="hide-mobile">Upload Date</th>
              <th style={{ textAlign: "center" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {materials.length > 0 ? (
              materials.map((m) => (
                <tr key={m.id}>
                  <td>
                    <div className="material-info-cell">
                      <span className="subject-badge">{m.subject_id}</span>
                      <div className="material-text">
                        <strong>{m.title}</strong>
                        <span className="date-subtext-mobile no-desktop">
                          {new Date(m.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="hide-mobile">
                    <span className="date-badge">
                      <FaCalendarAlt />{" "}
                      {new Date(m.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="action-cell">
                    <a
                      href={m.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="view-btn-icon"
                      title="View PDF"
                    >
                      <FaEye />
                    </a>
                    <button
                      onClick={() => handleDelete(m.id)}
                      className="delete-btn-icon"
                      title="Delete Material"
                    >
                      <FaTrash />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="3"
                  style={{ textAlign: "center", padding: "40px" }}
                >
                  No materials posted yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageMaterials;
