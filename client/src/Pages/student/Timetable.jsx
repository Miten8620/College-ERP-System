import React, { useState, useEffect } from "react";
import API from "../../api/axiosConfig";
import {
  FaClock,
  FaMapMarkerAlt,
  FaUserTie,
  FaFilter,
  FaCalendarAlt,
} from "react-icons/fa";
import "./Timetable.css";

const Timetable = () => {
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  const TIME_SLOTS = [
    { start: "09:15", end: "10:10", label: "09:15-10:10" },
    { start: "10:10", end: "11:05", label: "10:10-11:05" },
    { type: "recess", label: "11:05-11:15", text: "RECESS" },
    { start: "11:15", end: "12:10", label: "11:15-12:10" },
    { start: "12:10", end: "13:05", label: "12:10-01:05" }, // 13:05 for 1 PM
    { type: "recess", label: "01:05-01:40", text: "RECESS" },
    { start: "13:40", end: "14:35", label: "01:40-02:35" }, // 13:40 for 1:40 PM
    { start: "14:35", end: "15:30", label: "02:35-03:30" }, // 14:35 for 2:35 PM
  ];

  const DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  useEffect(() => {
    const fetchTimetable = async () => {
      // 1. Get metadata from localStorage
      let studentDept = localStorage.getItem("department");
      let studentSem = localStorage.getItem("semester");

      // 2. Fallback: Fetch from profile if localStorage is empty
      if (!studentDept || !studentSem) {
        try {
          const profileRes = await API.get("/student/profile-details");
          studentDept = profileRes.data.data.department;
          studentSem = profileRes.data.data.semester;
          localStorage.setItem("department", studentDept);
          localStorage.setItem("semester", studentSem);
        } catch (err) {
          console.error("Profile Fetch Error");
          setLoading(false);
          return;
        }
      }

      try {
        // ✅ FIXED URL: Matches your new unified backend route
        const url = `/student/timetable?dept=${encodeURIComponent(studentDept)}&sem=${studentSem}`;
        const res = await API.get(url);

        if (res.data.success) {
          setSchedule(res.data.data || []);
        }
      } catch (err) {
        console.error("Timetable Sync Error:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTimetable();
  }, []);

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
        <p>Syncing {localStorage.getItem("department")} Schedule...</p>
      </div>
    );

  return (
    <div className="timetable-container-clean animate-fade-in">
      <div className="attendance-style-outer-card">
        <div className="timetable-header-minimal">
          <div className="header-top">
            <div className="dept-badge">
              <FaFilter /> {localStorage.getItem("department")}
            </div>
          </div>
          <h1>Academic Schedule - Sem {localStorage.getItem("semester")}</h1>
        </div>

        <div className="table-wrapper">
          <table className="college-grid-table">
            <thead>
              <tr>
                <th className="sticky-col">Time</th>
                {DAYS.map((day) => (
                  <th key={day}>{day}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {TIME_SLOTS.map((slot, sIdx) => {
                if (slot.type === "recess") {
                  return (
                    <tr key={sIdx} className="recess-row">
                      <td className="time-cell sticky-col">{slot.label}</td>
                      <td colSpan="6" className="recess-text">
                        {slot.text}
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={sIdx}>
                    <td className="time-cell sticky-col">{slot.label}</td>
                    {DAYS.map((day) => {
                      // ✅ FIXED FILTER: Matches 'day' and 'start_time' column names
                      const subjects = schedule.filter((item) => {
                        const dbDay = String(item.day).trim(); // Changed from day_of_week
                        const dbTime = String(item.start_time).trim();
                        return dbDay === day && dbTime.startsWith(slot.start);
                      });

                      return (
                        <td key={day} className="timetable-cell">
                          {subjects.map((sub, i) => (
                            <div key={i} className="mini-subject-card">
                              <span className="sub-name">
                                {sub.subject_name}
                              </span>
                              <span className="sub-faculty">
                                ({sub.faculty_name || "TBD"})
                              </span>
                              {sub.room_no && (
                                <span className="sub-room">
                                  Rm: {sub.room_no}
                                </span>
                              )}
                            </div>
                          ))}
                          {subjects.length === 0 && (
                            <span className="no-class">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mobile-hint">← Swipe to see full week →</p>
      </div>
    </div>
  );
};

export default Timetable;
