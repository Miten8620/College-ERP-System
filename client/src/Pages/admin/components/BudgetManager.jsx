import React, { useState, useEffect } from "react";
import {
  FaWallet,
  FaPlusCircle,
  FaHistory,
  FaTrashAlt,
  FaBuilding,
  FaTag,
  FaFileInvoice,
} from "react-icons/fa";
import Swal from "sweetalert2";
import API from "../../../api/axiosConfig";

const BudgetManager = () => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState([]);

  const [financeData, setFinanceData] = useState({
    event_name: "",
    category: "General",
    department: "All",
    amount: "",
    transaction_type: "Expense",
    bill_no: "",
    description: "",
  });

  const fetchFinanceData = async () => {
    try {
      const historyRes = await API.get("/admin/finance/history");
      if (historyRes.data.success) setTransactions(historyRes.data.history);

      const summaryRes = await API.get("/admin/finance/summary");
      if (summaryRes.data.success) setSummary(summaryRes.data.data);
    } catch (err) {
      console.error("Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...financeData,
      amount: parseFloat(financeData.amount) || 0,
    };

    try {
      const res = await API.post("/admin/finance/add", payload);
      if (res.data.success) {
        Swal.fire("Success", "Institutional Record Logged!", "success");
        fetchFinanceData();
        setFinanceData({
          event_name: "",
          category: "General",
          department: "All",
          amount: "",
          transaction_type: "Expense",
          bill_no: "",
          description: "",
        });
      }
    } catch (err) {
      Swal.fire("Error", "Submission failed. Check fields.", "error");
    }
  };

  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Remove Record?",
      text: "This will affect the college's general balance.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Yes, delete it",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await API.delete(`/admin/finance/delete/${id}`);
        if (res.data.success) {
          Swal.fire("Deleted", "Record removed.", "success");
          fetchFinanceData();
        }
      } catch (err) {
        Swal.fire("Error", "Could not delete record", "error");
      }
    }
  };
  return (
    <div className="admin-page-content-wrapper">
      {/* --- 1. STANDARDIZED HEADER (Outside the cards) --- */}
      <div className="content-page-header">
        <div className="header-left-group">
          <h1>
            <FaPlusCircle /> College Budget Management
          </h1>
          <p>
            Universal Institutional Fund Management & Comprehensive Audit Log
          </p>
        </div>
        <div className="header-right-actions">
          {/* Placeholder for future budget stats */}
        </div>
      </div>

      {/* --- 2. MAIN SPLIT CONTENT --- */}
      <div className="split-layout-container">
        {/* LEFT PANEL: ENTRY FORM */}
        <div className="feature-card">
          <form className="glass-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Description/Event Name</label>
              <input
                type="text"
                placeholder="e.g., Library Books, Holi Fest, Lab Kits"
                required
                value={financeData.event_name}
                onChange={(e) =>
                  setFinanceData({ ...financeData, event_name: e.target.value })
                }
              />
            </div>

            <div
              className="form-row"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
                marginBottom: "15px",
              }}
            >
              <div className="form-group">
                <label>
                  <FaTag /> Category
                </label>
                <select
                  value={financeData.category}
                  onChange={(e) =>
                    setFinanceData({ ...financeData, category: e.target.value })
                  }
                >
                  <option value="General">General</option>
                  <option value="Academic">Academic (Books/Study)</option>
                  <option value="Accessory">Accessories (Lab/IT)</option>
                  <option value="Celebration">Celebration/Fest</option>
                  <option value="Infrastructure">Infrastructure/Repair</option>
                </select>
              </div>

              <div className="form-group">
                <label>
                  <FaBuilding /> Department
                </label>
                <select
                  value={financeData.department}
                  onChange={(e) =>
                    setFinanceData({
                      ...financeData,
                      department: e.target.value,
                    })
                  }
                >
                  <option value="All">All / Institutional</option>
                  <option value="Computer">Computer Engineering</option>
                  <option value="IT">IT Engineering</option>
                  <option value="Civil">Civil Engineering</option>
                  <option value="Mechanical">Mechanical Engineering</option>
                </select>
              </div>
            </div>

            <div
              className="form-row"
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "20px",
                marginBottom: "15px",
              }}
            >
              <div className="form-group">
                <label>Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={financeData.amount}
                  onChange={(e) =>
                    setFinanceData({ ...financeData, amount: e.target.value })
                  }
                />
              </div>
              <div className="form-group">
                <label>
                  <FaFileInvoice /> Bill/Ref No.
                </label>
                <input
                  type="text"
                  placeholder="Bill Number"
                  value={financeData.bill_no}
                  onChange={(e) =>
                    setFinanceData({ ...financeData, bill_no: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="form-group">
              <label>Transaction Type</label>
              <select
                value={financeData.transaction_type}
                onChange={(e) =>
                  setFinanceData({
                    ...financeData,
                    transaction_type: e.target.value,
                  })
                }
              >
                <option value="Expense">Expense (Payment Out)</option>
                <option value="Income">Income (Sponsorship/Grant)</option>
              </select>
            </div>

            <button
              type="submit"
              className="submit-btn"
              style={{ marginTop: "20px" }}
            >
              Update College Budget
            </button>
          </form>
        </div>

        {/* RIGHT PANEL: TRANSACTION HISTORY */}
        <div className="feature-card">
          <div
            className="panel-header"
            style={{
              marginBottom: "20px",
              borderBottom: "1px solid rgba(0,0,0,0.05)",
              paddingBottom: "10px",
            }}
          >
            <h3
              style={{
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: "10px",
              }}
            >
              <FaHistory /> Transaction History
            </h3>
          </div>

          <div className="history-list-wrapper">
            {transactions.length > 0 ? (
              transactions.map((item) => (
                <div key={item.log_id} className="history-item-row">
                  <div className="history-item-details">
                    <span className="history-item-title">
                      {item.event_name}
                      <small
                        style={{
                          marginLeft: "8px",
                          color: "#4f46e5",
                          fontWeight: "bold",
                        }}
                      >
                        [{item.department}]
                      </small>
                    </span>
                    <span className="history-item-date">
                      ₹{item.amount} | {item.category} | {item.transaction_type}
                    </span>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "5px",
                      }}
                    >
                      <small style={{ color: "#94a3b8" }}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </small>
                      {item.bill_no && (
                        <span
                          style={{
                            fontSize: "0.7rem",
                            background: "#f1f5f9",
                            padding: "2px 6px",
                            borderRadius: "4px",
                          }}
                        >
                          Ref: {item.bill_no}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(item.log_id)}
                  >
                    <FaTrashAlt />
                  </button>
                </div>
              ))
            ) : (
              <p style={{ textAlign: "center", opacity: 0.5, padding: "40px" }}>
                No records found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BudgetManager;
