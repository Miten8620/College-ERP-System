import React, { useState, useEffect } from "react";
import API from "../api/axiosConfig";
import {
  FaCalendarAlt,
  FaUser,
  FaExternalLinkAlt,
  FaBullhorn,
} from "react-icons/fa";
import "./EventBanner.css";

const EventBanner = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await API.get("/student/events");
        if (response.data.success) {
          setEvents(response.data.data || []);
        }
      } catch (err) {
        console.error("API Error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  if (loading)
    return <div className="event-loader">Syncing campus updates...</div>;

  return (
    <div className="event-sider-wrapper glass-morphic">
      <div className="sider-header">
        <h3 className="sider-title">
          <FaBullhorn className="title-icon" />
          Upcoming Events
        </h3>
        <span className="event-count-pill">{events.length} Active</span>
      </div>

      <div className="event-scroll-container">
        {events.length > 0 ? (
          events.map((ev) => (
            <div key={ev.event_id} className="event-item-card animate-slide-in">
              {/* Content Section */}
              <div className="event-content-section">
                <div className="event-header-row">
                  <span className="event-badge">New Announcement</span>
                  <h4 className="event-card-title">{ev.title}</h4>
                </div>

                <p className="event-card-desc">{ev.description}</p>

                <div className="event-meta">
                  <span className="meta-item">
                    <FaCalendarAlt />
                    {new Date(ev.event_date).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                  <span className="meta-item">
                    <FaUser /> {ev.posted_by_name || "Academic Office"}
                  </span>
                </div>
              </div>

              {/* Action Section */}
              {ev.form_link && (
                <div className="event-action-section">
                  <a
                    href={
                      ev.form_link.startsWith("http")
                        ? ev.form_link
                        : `https://${ev.form_link}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="register-btn"
                  >
                    Join Now <FaExternalLinkAlt className="btn-icon" />
                  </a>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="no-events-placeholder">
            <p>No active events for now. Check back later!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventBanner;
