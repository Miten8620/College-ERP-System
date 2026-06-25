import React, { useState, useEffect } from "react";
import {
  FaUserPlus,
  FaUsers,
  FaTrashAlt,
  FaUserTie,
  FaBuilding,
  FaLayerGroup,
} from "react-icons/fa";
import Swal from "sweetalert2";
import API from "../../../api/axiosConfig";
import { useLocation } from "react-router-dom";

const UserManagement = () => {
  const location = useLocation();

  // 1. DYNAMIC ROLE DETECTION
  const isFaculty = location.pathname.includes("faculty");
  const currentRole = isFaculty ? "faculty" : "student";

  const [users, setUsers] = useState([]);
  const [formData, setFormData] = useState({
    id: "",
    full_name: "",
    email: "",
    department: "Computer Engineering",
    semester: "1",
  });

  const fetchUsers = async () => {
    try {
      const endpoint = isFaculty ? "/admin/faculty" : "/admin/students";
      const res = await API.get(endpoint);
      if (res.data.success) {
        setUsers(res.data.data);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  };

  useEffect(() => {
    setFormData({
      id: "",
      full_name: "",
      email: "",
      department: "Computer Engineering",
      semester: "1",
    });
    fetchUsers();
  }, [location.pathname]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const endpoint = isFaculty ? "/admin/add-faculty" : "/admin/add-student";
      const res = await API.post(endpoint, formData);

      if (res.data.success) {
        Swal.fire("Success", `${currentRole} Registered`, "success");
        fetchUsers();
        setFormData({
          id: "",
          full_name: "",
          email: "",
          department: "Computer Engineering",
          semester: "1",
        });
      }
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Registration failed",
        "error",
      );
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Are you sure?",
      text: `You are about to delete this ${currentRole}.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      try {
        const endpoint = isFaculty
          ? `/admin/delete-faculty/${id}`
          : `/admin/delete-student/${id}`;
        const res = await API.delete(endpoint);
        if (res.data.success) {
          Swal.fire("Deleted!", "Record removed.", "success");
          fetchUsers();
        }
      } catch (err) {
        Swal.fire("Error", "Delete failed.", "error");
      }
    }
  };

  return (
    <div className="split-layout-container">
      {/* LEFT PANEL: REGISTRATION FORM */}
      <div className="layout-panel-left feature-card">
        <div className="panel-header">
          <h3>
            {isFaculty ? <FaUserTie /> : <FaUserPlus />} Register{" "}
            {isFaculty ? "Faculty" : "Student"}
          </h3>
          <p>Vital records for {currentRole} institutional profile.</p>
        </div>

        <form className="minimal-vertical-form" onSubmit={handleAdd}>
          <div className="input-group">
            <label>{isFaculty ? "Faculty ID" : "Enrollment No"}</label>
            <input
              type="text"
              placeholder={isFaculty ? "e.g. FAC001" : "e.g. 20260001"}
              required
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
            />
          </div>

          <div className="input-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="First Last"
              required
              value={formData.full_name}
              onChange={(e) =>
                setFormData({ ...formData, full_name: e.target.value })
              }
            />
          </div>

          {/* NEW DYNAMIC ROW: DEPT & SEM */}
          <div className="date-input-row">
            <div className="input-group">
              <label>
                <FaBuilding /> Department
              </label>
              <select
                className="dept-select"
                value={formData.department}
                onChange={(e) =>
                  setFormData({ ...formData, department: e.target.value })
                }
              >
                <option value="Computer Engineering">Computer</option>
                <option value="Information Technology">IT</option>
                <option value="Mechanical Engineering">Mechanical</option>
                <option value="Civil Engineering">Civil</option>
              </select>
            </div>

            {/* Show Semester only for Students */}
            {!isFaculty && (
              <div className="input-group">
                <label>
                  <FaLayerGroup /> Semester
                </label>
                <select
                  className="dept-select"
                  value={formData.semester}
                  onChange={(e) =>
                    setFormData({ ...formData, semester: e.target.value })
                  }
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                    <option key={s} value={s}>
                      Sem {s}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="input-group">
            <label>Official Email</label>
            <input
              type="email"
              placeholder="name@spce.ac.in"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
          </div>

          <button type="submit" className="black-action-btn">
            Register {isFaculty ? "Faculty" : "Student"}
          </button>
        </form>
      </div>

      {/* RIGHT PANEL: RECORDS LIST */}
      <div className="layout-panel-right feature-card">
        <div className="panel-header">
          <h3>
            <FaUsers /> {isFaculty ? "Faculty" : "Student"} Records
          </h3>
          <p>Database of all active registered {currentRole}s.</p>
        </div>

        <div className="history-list-wrapper">
          {users.length > 0 ? (
            users.map((u, index) => {
              const displayId = isFaculty ? u.faculty_id : u.enrollment_no;
              return (
                <div key={displayId || index} className="history-item-row">
                  <div className="history-item-details">
                    <span className="history-item-title">{u.full_name}</span>
                    <span className="history-item-date">
                      {displayId} |{" "}
                      <span className="dept-tag">{u.department}</span>{" "}
                      {!isFaculty && `(Sem ${u.semester})`}
                    </span>
                  </div>
                  <button
                    className="delete-action-btn"
                    onClick={() => handleDelete(displayId)}
                  >
                    <FaTrashAlt />
                  </button>
                </div>
              );
            })
          ) : (
            <div className="empty-state">No {currentRole} records found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
