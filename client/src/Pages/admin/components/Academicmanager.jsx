import React, { useState, useEffect } from "react";
import { FaBuilding, FaBook, FaPlus, FaTrashAlt } from "react-icons/fa";
import Swal from "sweetalert2";
import API from "../../../api/axiosConfig";

const AcademicManager = () => {
  const [courses, setCourses] = useState([]);
  const [courseData, setCourseData] = useState({
    code: "",
    name: "",
    dept: "Computer Engineering",
    credits: "",
  });

  // 1. Fetch real course data from the backend
  const fetchCourses = async () => {
    try {
      // Changed from /admin/stats to a specific courses route
      const res = await API.get("/admin/courses");
      if (res.data.success) {
        setCourses(res.data.data);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // 2. Fixed: Corrected the variable reference from formData to courseData
  const handleAddCourse = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/admin/add-course", {
        course_code: courseData.code,
        course_name: courseData.name,
        department: courseData.dept,
        credits: courseData.credits,
      });

      if (res.data.success) {
        Swal.fire({
          title: "Success",
          text: "New Course Registered",
          icon: "success",
          timer: 1500,
          showConfirmButton: false,
        });
        // Reset form after successful submission
        setCourseData({
          code: "",
          name: "",
          dept: "Computer Engineering",
          credits: "",
        });
        fetchCourses();
      }
    } catch (err) {
      console.error("Submit Error:", err);
      Swal.fire(
        "Error",
        err.response?.data?.message || "Check if Course Code already exists",
        "error",
      );
    }
  };

  const handleDeleteCourse = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete Course?",
      text: "This will remove the course from the academic system.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, delete",
    });

    if (confirm.isConfirmed) {
      try {
        await API.delete(`/admin/delete-course/${id}`);
        Swal.fire("Deleted!", "Course removed successfully.", "success");
        fetchCourses();
      } catch (err) {
        Swal.fire("Error", "Could not delete course", "error");
      }
    }
  };

  return (
    <div className="split-layout-container">
      {/* LEFT: ADD COURSE FORM */}
      <div className="layout-panel-left">
        <div className="panel-header">
          <h3>
            <FaPlus /> Add New Course
          </h3>
          <p>Register a new subject into the academic system.</p>
        </div>
        <form className="glass-form" onSubmit={handleAddCourse}>
          <div className="form-group">
            <input
              type="text"
              placeholder="Course Code (e.g. CS101)"
              required
              value={courseData.code}
              onChange={(e) =>
                setCourseData({ ...courseData, code: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <input
              type="text"
              placeholder="Course Name"
              required
              value={courseData.name}
              onChange={(e) =>
                setCourseData({ ...courseData, name: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <select
              value={courseData.dept}
              onChange={(e) =>
                setCourseData({ ...courseData, dept: e.target.value })
              }
              required
            >
              <option value="Computer Engineering">Computer Engineering</option>
              <option value="Civil Engineering">Civil Engineering</option>
              <option value="Mechanical Engineering">
                Mechanical Engineering
              </option>
              <option value="Electrical Engineering">
                Electrical Engineering
              </option>
            </select>
          </div>
          <div className="form-group">
            <input
              type="number"
              placeholder="Credits"
              required
              value={courseData.credits}
              onChange={(e) =>
                setCourseData({ ...courseData, credits: e.target.value })
              }
            />
          </div>
          <button type="submit" className="submit-btn">
            Register Course
          </button>
        </form>
      </div>

      {/* RIGHT: COURSE RECORDS */}
      <div className="layout-panel-right">
        <div className="panel-header">
          <h3>
            <FaBook /> Academic Records
          </h3>
          <p>Current active subjects in SPCE.</p>
        </div>
        <div className="history-list-wrapper">
          {courses.length > 0 ? (
            courses.map((course) => (
              <div key={course.course_id} className="history-item-row">
                <div className="history-item-details">
                  <span className="history-item-title">
                    {course.course_name}
                  </span>
                  <span className="history-item-date">
                    {course.course_code} | {course.department} |{" "}
                    {course.credits} Credits
                  </span>
                </div>
                <button
                  className="delete-action-btn"
                  onClick={() => handleDeleteCourse(course.course_id)}
                >
                  <FaTrashAlt />
                </button>
              </div>
            ))
          ) : (
            <div
              className="empty-state"
              style={{ textAlign: "center", padding: "20px", opacity: 0.6 }}
            >
              <p>No courses registered yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcademicManager;
