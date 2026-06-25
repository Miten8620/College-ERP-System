import { useState, useEffect } from "react";
import "./Fees.css";
import API from "../../api/axiosConfig";
import Swal from "sweetalert2";
import QRCode from "react-qr-code";
import {
  FaCheckCircle,
  FaHourglassHalf,
  FaLock,
  FaDownload,
  FaUniversity,
  FaShieldAlt,
  FaQrcode,
  FaCloudUploadAlt, // 👈 New icon for upload
} from "react-icons/fa";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const Fees = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [utrNumber, setUtrNumber] = useState("");
  const [screenshot, setScreenshot] = useState(null); // 👈 NEW STATE FOR FILE
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasScanned, setHasScanned] = useState(false);

  const TEST_AMOUNT = 100;
  const collegeUpiId = "7600721592@ptaxis";

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    const studentId = localStorage.getItem("enrollment_no");
    if (!studentId) {
      setLoading(false);
      return;
    }
    try {
      const res = await API.get(`/student/fees/${studentId}`);
      const data = res.data.data
        ? Array.isArray(res.data.data)
          ? res.data.data
          : [res.data.data]
        : [];
      setFees(data);
    } catch (err) {
      setFees([]);
    } finally {
      setLoading(false);
    }
  };

  const generateReceipt = (fee) => {
    const doc = new jsPDF();
    const enrollment = localStorage.getItem("enrollment_no") || "N/A";
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59);
    doc.text("Sardar Patel College of Engineering", 105, 20, {
      align: "center",
    });
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Official Digital Fee Receipt", 105, 28, { align: "center" });
    doc.line(20, 32, 190, 32);

    autoTable(doc, {
      startY: 40,
      body: [
        ["Enrollment No", enrollment],
        ["Status", "VERIFIED"],
        ["Transaction ID", fee.transaction_id || "SYSTEM_GEN"],
        ["Date", new Date().toLocaleDateString()],
      ],
      theme: "plain",
      styles: { fontSize: 11, cellPadding: 5 },
    });

    autoTable(doc, {
      startY: 75,
      head: [["Description", "Amount Paid", "Balance"]],
      body: [["Academic Semester Fees (2026)", `INR ${TEST_AMOUNT}`, "INR 0"]],
      theme: "grid",
      headStyles: { fillColor: [79, 70, 229] },
    });
    doc.save(`Akiyam_Receipt_${enrollment}.pdf`);
    Swal.fire("Success", "Professional Receipt Downloaded", "success");
  };

  const handlePaymentSubmit = async (feeId) => {
    if (!utrNumber || utrNumber.length !== 12) {
      return Swal.fire("Error", "UTR must be exactly 12 digits.", "error");
    }

    // 🛑 VALIDATION: Must upload screenshot
    if (!screenshot) {
      return Swal.fire(
        "Error",
        "Please upload the payment screenshot.",
        "error",
      );
    }

    const formData = new FormData(); // 👈 Use FormData for file uploads
    formData.append("fee_id", feeId);
    formData.append("transaction_id", utrNumber);
    formData.append("enrollment_no", localStorage.getItem("enrollment_no"));
    formData.append("payment_proof", screenshot); // 👈 Match 'payment_proof' in your Route

    setIsSubmitting(true);
    try {
      await API.post("/student/submit-payment-proof", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      Swal.fire(
        "Success",
        "Evidence submitted! Admin will verify soon.",
        "success",
      );
      setUtrNumber("");
      setScreenshot(null);
      setHasScanned(false);
      fetchFees();
    } catch (err) {
      const msg = err.response?.data?.message || "Submission failed.";
      Swal.fire("Error", msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading)
    return (
      <div className="loader-container">
        <div className="loader"></div>
      </div>
    );

  const currentFee = fees.length > 0 ? fees[0] : null;
  const isVerified = currentFee?.status === "Verified";
  const isPending = currentFee?.status === "Pending";

  return (
    <div className="fees-portal-wrapper animate-fade-in">
      <div className="premium-feature-card">
        {/* --- 1. HEADER --- */}
        <div className="portal-header">
          <div className="header-text">
            <div className="title-icon-group">
              <FaUniversity className="main-portal-icon" />
              <h1>Financial Portal</h1>
            </div>
            <p>Institutional Treasury & Digital Receipt Management</p>
          </div>
          <div className="session-badge">Session 2025-26</div>
        </div>

        {/* --- 2. SUCCESS STATE --- */}
        {isVerified && (
          <div className="premium-success-banner">
            <div className="success-glow"></div>
            <FaCheckCircle className="check-icon-large" />
            <div className="banner-info">
              <h3>Payment Confirmed</h3>
              <p>
                Your institutional ledger is updated and all balances are
                settled.
              </p>
            </div>
          </div>
        )}

        {/* --- 3. TWO-STEP INTERFACE --- */}
        {!isVerified && (
          <div className="payment-grid-layout">
            {/* STEP 1: SCANNING */}
            <div className={`qr-section ${hasScanned ? "step-complete" : ""}`}>
              <div className="step-tag">Step 1: Scan & Pay</div>
              <div className="qr-wrapper">
                <QRCode
                  value={`upi://pay?pa=${collegeUpiId}&am=${TEST_AMOUNT}`}
                  size={140}
                />
              </div>
              <div className="amount-display">
                <span>Total Due</span>
                <strong>₹{TEST_AMOUNT}.00</strong>
              </div>
              {!hasScanned ? (
                <button
                  className="btn-confirm-scan"
                  onClick={() => setHasScanned(true)}
                >
                  <FaQrcode /> I have scanned the QR
                </button>
              ) : (
                <div className="scan-confirmed-badge">
                  <FaCheckCircle /> Scan Acknowledged
                </div>
              )}
            </div>

            {/* STEP 2: SUBMISSION (LOCKED) */}
            <div
              className={`utr-form-section ${!hasScanned ? "section-locked" : "animate-slide-up"}`}
            >
              <div className="step-tag">Step 2: Submit Proof</div>

              {!hasScanned ? (
                <div className="lock-overlay">
                  <FaLock className="lock-icon" />
                  <p>Finish Step 1 to unlock submission</p>
                </div>
              ) : (
                <>
                  <h3>Payment Evidence</h3>
                  <p>Enter UTR and upload the GPay/PhonePe screenshot.</p>

                  <div className="input-group-premium">
                    <input
                      type="text"
                      placeholder="12-digit UTR"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      maxLength={12}
                    />

                    {/* 📸 NEW FILE UPLOAD INPUT */}
                    <div className="premium-file-input">
                      <label htmlFor="file-upload" className="file-label">
                        <FaCloudUploadAlt />
                        {screenshot
                          ? screenshot.name
                          : "Upload Payment Screenshot"}
                      </label>
                      <input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setScreenshot(e.target.files[0])}
                        style={{ display: "none" }}
                      />
                    </div>

                    <p className="warning-text">
                      <FaShieldAlt /> <strong>Note:</strong> Fake UTRs or
                      screenshots will be rejected instantly by the Admin panel.
                    </p>

                    <button
                      onClick={() => handlePaymentSubmit(currentFee?.id)}
                      disabled={isSubmitting}
                      className="btn-aki-primary"
                    >
                      {isSubmitting ? "Uploading..." : "Submit to Admin"}
                    </button>

                    <button
                      className="btn-text-only"
                      onClick={() => {
                        setHasScanned(false);
                        setScreenshot(null);
                      }}
                    >
                      Reset Steps
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* --- 4. STATEMENT TABLE --- */}
        <div className="statement-container">
          <div className="statement-row header-row">
            <span>Description</span>
            <span>Ledger Status</span>
            <span style={{ textAlign: "right" }}>Documentation</span>
          </div>

          {currentFee ? (
            <div className="statement-row data-row">
              <div className="desc-cell">
                <strong>Academic Semester Fees</strong>
                <span className="sub-detail">Term: Jan - June 2026</span>
              </div>

              <div className="status-cell">
                <span
                  className={`aki-status ${currentFee.status.toLowerCase()}`}
                >
                  {currentFee.status}
                </span>
              </div>

              <div className="action-cell">
                {isVerified ? (
                  <button
                    className="btn-download-premium"
                    onClick={() => generateReceipt(currentFee)}
                  >
                    <FaDownload /> <span>Download Receipt</span>
                  </button>
                ) : (
                  <div className="locked-state">
                    {isPending ? (
                      <FaHourglassHalf className="spin" />
                    ) : (
                      <FaLock />
                    )}
                    <span>{isPending ? "Admin Verifying" : "Locked"}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-statement">No records found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Fees;
