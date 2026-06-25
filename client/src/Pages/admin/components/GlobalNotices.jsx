import React, { useState, useEffect } from "react";
import { FaBullhorn, FaPaperPlane, FaTrashAlt } from "react-icons/fa";
import Swal from "sweetalert2";
import API from "../../../api/axiosConfig";

const GlobalNotices = () => {
  const [notices, setNotices] = useState([]);

  // State initialized as noticeData
  const [noticeData, setNoticeData] = useState({
    title: "",
    content: "",
    role: "all",
  });

  const fetchNotices = async () => {
    try {
      const res = await API.get("/admin/notices");
      if (res.data.success) setNotices(res.data.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      // Using noticeData to match state
      const res = await API.post("/admin/post-notice", {
        title: noticeData.title,
        content: noticeData.content,
        target_role: noticeData.role,
      });

      if (res.data.success) {
        Swal.fire("Published!", "Notice sent to the dashboard.", "success");
        setNoticeData({ title: "", content: "", role: "all" }); // Reset form
        fetchNotices(); // Refresh the list after posting
      }
    } catch (err) {
      console.error("Notice Error:", err);
      Swal.fire("Error", "Check terminal for 500 error details", "error");
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Remove Notice?",
      text: "This announcement will disappear for everyone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, delete it",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await API.delete(`/admin/delete-notice/${id}`);
        if (res.data.success) {
          Swal.fire("Deleted", "Notice removed.", "success");
          fetchNotices();
        }
      } catch (err) {
        Swal.fire("Error", "Could not delete notice", "error");
      }
    }
  };

  return (
    <div className="split-layout-container">
      {/* LEFT: FORM SECTION */}
      <div className="layout-panel-left">
        <div className="panel-header">
          <h3>
            <FaBullhorn /> Global Broadcast
          </h3>
          <p>Post announcements for students and faculty members.</p>
        </div>
        <form className="glass-form" onSubmit={handlePost}>
          <div className="form-group">
            <label>Notice Title</label>
            <input
              type="text"
              placeholder="Important: Exam Dates Updated"
              required
              value={noticeData.title}
              onChange={(e) =>
                setNoticeData({ ...noticeData, title: e.target.value })
              }
            />
          </div>
          <div className="form-group">
            <label>Target Audience</label>
            <select
              value={noticeData.role}
              onChange={(e) =>
                setNoticeData({ ...noticeData, role: e.target.value })
              }
            >
              <option value="all">Everyone</option>
              <option value="student">Students Only</option>
              <option value="faculty">Faculty Only</option>
            </select>
          </div>
          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="4"
              placeholder="Enter the details of the notice..."
              required
              value={noticeData.content}
              onChange={(e) =>
                setNoticeData({ ...noticeData, content: e.target.value })
              }
            />
          </div>
          <button type="submit" className="submit-btn">
            <FaPaperPlane /> Publish Notice
          </button>
        </form>
      </div>

      {/* RIGHT: HISTORY LIST SECTION */}
      <div className="layout-panel-right">
        <div className="panel-header">
          <h3>Notice History</h3>
          <p>Recently published announcements.</p>
        </div>
        <div className="history-list-wrapper">
          {notices.map((n, index) => (
            <div key={n.notice_id || index} className="history-item-row">
              <div className="history-item-details">
                <span className="history-item-title">{n.title}</span>
                <span className="history-item-date">
                  To: {n.target_role} |{" "}
                  {new Date(n.created_at).toLocaleDateString()}
                </span>
              </div>
              <button
                className="delete-action-btn"
                onClick={() => handleDelete(n.notice_id)}
              >
                <FaTrashAlt />
              </button>
            </div>
          ))}
          {notices.length === 0 && (
            <p style={{ textAlign: "center", opacity: 0.5, marginTop: "20px" }}>
              No active notices.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default GlobalNotices;
