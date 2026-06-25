import React, { useState } from "react";
import Swal from "sweetalert2";
import API from "../../../api/axiosConfig";
import {
  FaPaperPlane,
  FaBullhorn,
  FaLink,
  FaCalendarCheck,
} from "react-icons/fa";
import "./EventPoster.css";

const EventPoster = ({ onPostSuccess }) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_date: "",
    form_link: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const facultyId = localStorage.getItem("userId");
    try {
      const response = await API.post("/faculty/events", {
        ...formData,
        faculty_id: facultyId,
      });
      if (response.data.success) {
        Swal.fire({
          title: "Broadcasted!",
          text: "Event is now live on student dashboards.",
          icon: "success",
          confirmButtonColor: "#4f46e5",
          borderRadius: "15px",
        });

        setFormData({
          title: "",
          description: "",
          event_date: "",
          form_link: "",
        });

        // Refresh the history list in parent component
        if (onPostSuccess) onPostSuccess();
      }
    } catch (err) {
      Swal.fire("Error", "Failed to post event.", "error");
    }
  };

  return (
    <div className="event-poster-internal animate-fade-in">
      {/* 🛑 REMOVED INNER FEATURE-CARD TO PREVENT DOUBLE BORDERS */}
      <form onSubmit={handleSubmit} className="pro-event-form">
        {/* Event Title */}
        <div className="form-group-sleek">
          <label>
            <FaBullhorn /> Event Title
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Annual Tech Symposium 2026"
            required
          />
        </div>

        <div className="form-grid-row">
          {/* Registration Link */}
          <div className="form-group-sleek">
            <label>
              <FaLink /> Registration Link
            </label>
            <input
              type="url"
              name="form_link"
              value={formData.form_link}
              onChange={handleChange}
              placeholder="https://forms.gle/..."
            />
          </div>

          {/* Event Date */}
          <div className="form-group-sleek">
            <label>
              <FaCalendarCheck /> Event Date
            </label>
            <input
              type="date"
              name="event_date"
              value={formData.event_date}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {/* Description */}
        <div className="form-group-sleek">
          <label>Detailed Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Provide key details, venue, and timings..."
            rows="3"
            required
          ></textarea>
        </div>

        <div className="form-action-pro">
          <button type="submit" className="pro-submit-btn">
            <FaPaperPlane /> <span>Publish Announcement</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventPoster;
