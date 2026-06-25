import React, { useState, useEffect } from "react";
import API from "../../../api/axiosConfig";
import {
  FaMoneyCheckAlt,
  FaSearch,
  FaCheck,
  FaTimes,
  FaHistory,
  FaCheckCircle,
  FaTimesCircle,
  FaLock,
  FaImage, // 👈 New icon for the proof button
} from "react-icons/fa";
import Swal from "sweetalert2";
import "./FeeManager.css";

const FeeManagement = () => {
  const [feeList, setFeeList] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchFees = async () => {
    setIsRefreshing(true);
    try {
      const res = await API.get("/admin/fee-summary");
      if (res.data.success) setFeeList(res.data.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  useEffect(() => {
    fetchFees();
  }, []);

  // --- 📸 NEW: View Proof Function ---
  const viewProof = (screenshotPath) => {
    if (!screenshotPath) {
      return Swal.fire(
        "No Proof",
        "No screenshot uploaded for this transaction.",
        "info",
      );
    }

    // Replace Windows backslashes with forward slashes for the URL
    const cleanPath = screenshotPath.replace(/\\/g, "/");
    const imageUrl = `http://localhost:5000/${cleanPath}`;

    Swal.fire({
      title: "Payment Evidence",
      text: "Verify this image matches the UTR and your bank records.",
      imageUrl: imageUrl,
      imageAlt: "Student Payment Screenshot",
      width: 500,
      imageWidth: 400,
      confirmButtonText: "Back to Ledger",
      confirmButtonColor: "#4f46e5",
      showCloseButton: true,
    });
  };

  const handleVerify = async (id, newStatus, enrollment_no) => {
    const result = await Swal.fire({
      title: "Confirm Audit?",
      text: `Set status to ${newStatus} for ID: ${enrollment_no}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Update",
      confirmButtonColor: newStatus === "Verified" ? "#10b981" : "#ef4444",
    });

    if (result.isConfirmed) {
      try {
        const res = await API.post("/admin/update-fee-status", {
          id,
          status: newStatus,
          enrollment_no,
        });
        if (res.data.success) {
          Swal.fire("Updated!", res.data.message, "success");
          fetchFees();
        }
      } catch (err) {
        Swal.fire("Error", "Update failed", "error");
      }
    }
  };

  const totalCollected = feeList.reduce(
    (acc, curr) => acc + Number(curr.paid_fees || 0),
    0,
  );
  const pendingCount = feeList.filter((f) => f.status === "Pending").length;

  return (
    <div className="admin-page-content-wrapper animate-fade-in">
      <div className="feature-card">
        {/* --- 1. INTERNAL HEADER --- */}
        <div className="panel-internal-header fee-header-flex">
          <div className="header-left-group">
            <h2 className="steady-title">
              <FaMoneyCheckAlt className="title-icon" /> Fee Ledger
            </h2>
            <p className="steady-subtitle">
              Institutional Finance Audit •{" "}
              <span className="test-badge-inline">₹100 Test Mode</span>
            </p>
          </div>

          {/* --- 2. STATS RIBBON --- */}
          <div className="header-stats-group">
            <div className="mini-stat-box">
              <small>COLLECTED</small>
              <strong>₹{totalCollected.toLocaleString()}</strong>
            </div>
            <div className="mini-stat-box pending-border">
              <small>PENDING</small>
              <strong>{pendingCount}</strong>
            </div>
          </div>
        </div>

        {/* --- 3. CONTROLS --- */}
        <div className="fee-controls-row">
          <div className="search-bar-morphic">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by ID or Name..."
              onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
            />
          </div>
          <button
            className={`refresh-btn-circle ${isRefreshing ? "spinning" : ""}`}
            onClick={fetchFees}
            title="Sync Ledger"
          >
            <FaHistory />
          </button>
        </div>

        {/* --- 4. THE TABLE --- */}
        <div className="table-responsive-wrapper erp-table-margin">
          <table className="erp-modern-table">
            <thead>
              <tr>
                <th>Student Identity</th>
                <th>Txn Reference & Proof</th>
                <th>Status</th>
                <th style={{ textAlign: "center" }}>Audit Action</th>
              </tr>
            </thead>
            <tbody>
              {feeList
                .filter(
                  (f) =>
                    f.enrollment_no.toLowerCase().includes(searchTerm) ||
                    f.student_name?.toLowerCase().includes(searchTerm),
                )
                .map((fee) => (
                  <tr
                    key={fee.id}
                    className={fee.paid_fees === 100 ? "test-row" : ""}
                  >
                    <td data-label="Student Identity">
                      <div className="student-info-stack">
                        <span className="name">
                          {fee.student_name || "New Student"}
                        </span>
                        <span className="enrollment">
                          ID: {fee.enrollment_no}
                        </span>
                      </div>
                    </td>

                    {/* 📸 TXN & PROOF COLUMN UPDATED */}
                    <td data-label="Txn Reference & Proof">
                      <div className="txn-column-flex">
                        <code className="txn-id-badge">
                          {fee.transaction_id || "AWAITING"}
                        </code>
                        {fee.payment_screenshot && (
                          <button
                            className="btn-view-proof"
                            onClick={() => viewProof(fee.payment_screenshot)}
                          >
                            <FaImage /> View Screenshot
                          </button>
                        )}
                      </div>
                    </td>

                    <td data-label="Status">
                      <span
                        className={`status-pill ${fee.status.toLowerCase()}`}
                      >
                        {fee.status}
                      </span>
                    </td>

                    <td data-label="Audit Action" className="action-cell">
                      {fee.status === "Pending" && fee.transaction_id ? (
                        <div className="action-group-btns">
                          <button
                            className="btn-verify"
                            onClick={() =>
                              handleVerify(
                                fee.id,
                                "Verified",
                                fee.enrollment_no,
                              )
                            }
                          >
                            <FaCheck /> <span>Verify</span>
                          </button>
                          <button
                            className="btn-reject"
                            onClick={() =>
                              handleVerify(
                                fee.id,
                                "Rejected",
                                fee.enrollment_no,
                              )
                            }
                          >
                            <FaTimes /> <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <div
                          className={`status-display-box ${fee.status.toLowerCase()}`}
                        >
                          {fee.status === "Verified" && (
                            <FaCheckCircle className="status-icon" />
                          )}
                          {(fee.status === "Rejected" ||
                            !fee.transaction_id) && (
                            <FaTimesCircle className="status-icon" />
                          )}
                          {fee.status === "Pending" && !fee.transaction_id && (
                            <FaLock className="status-icon" />
                          )}
                          <span className="status-text">
                            {!fee.transaction_id ? "Unpaid" : fee.status}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FeeManagement;
