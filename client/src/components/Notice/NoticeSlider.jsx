import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import "./NoticeSlider.css"; // Add some CSS for the 'slider' look

const NoticeSlider = () => {
  const [notices, setNotices] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchNotices = async () => {
      const res = await API.get("/admin/notices/active");
      if (res.data.success) setNotices(res.data.data);
    };
    fetchNotices();
  }, []);

  // Auto-slide logic: Changes notice every 5 seconds
  useEffect(() => {
    if (notices.length > 0) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % notices.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [notices]);

  if (notices.length === 0) return null;

  return (
    <div className="notice-slider-container">
      <div className="slider-content glass-effect">
        <span className="badge">NEW ANNOUNCEMENT</span>
        <h3>{notices[currentIndex].title}</h3>
        <p>{notices[currentIndex].content}</p>
        <div className="slider-dots">
          {notices.map((_, i) => (
            <div
              key={i}
              className={`dot ${i === currentIndex ? "active" : ""}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default NoticeSlider;
