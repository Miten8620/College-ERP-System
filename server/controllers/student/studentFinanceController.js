import db from "../../config/db.js";

// --- Helper function (Internal to this file) ---
const handleRequest = async (req, res, modelFunc, idParam = null) => {
  try {
    const id = idParam || req.params.id || req.body.enrollment_no;
    const [rows] = await modelFunc(id);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 1. Submit Payment Proof ---
// --- Updated Submit Payment Proof with Screenshot Support ---
export const submitPaymentProof = async (req, res) => {
  const { enrollment_no, transaction_id, fee_id } = req.body;

  // 📸 Get the file path from Multer (req.file)
  const screenshotPath = req.file ? req.file.path : null;

  // Layer 1: Mandatory Screenshot Check
  if (!screenshotPath) {
    return res.status(400).json({
      success: false,
      message: "Payment screenshot is mandatory for verification.",
    });
  }

  // Layer 2: Strict Format Validation
  const utrRegex = /^\d{12}$/;
  if (!utrRegex.test(transaction_id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid UTR format. It must be exactly 12 digits.",
    });
  }

  try {
    // Layer 3: Duplicate UTR Check
    const [existingUTR] = await db.query(
      "SELECT enrollment_no FROM fees WHERE transaction_id = ?",
      [transaction_id],
    );

    if (existingUTR.length > 0) {
      return res.status(400).json({
        success: false,
        message:
          "This Transaction ID has already been used. Please enter your unique UTR.",
      });
    }

    // Layer 4: Secure Update with Screenshot path
    // Note: We update payment_screenshot and keep status as 'Pending'
    const query = `
      UPDATE fees 
      SET transaction_id = ?, 
          payment_screenshot = ?, 
          status = 'Pending', 
          payment_date = NOW() 
      WHERE id = ? AND enrollment_no = ?`;

    const [result] = await db.query(query, [
      transaction_id,
      screenshotPath, // Path to the uploaded file
      fee_id,
      enrollment_no,
    ]);

    if (result.affectedRows > 0) {
      res.status(200).json({
        success: true,
        message:
          "Proof submitted! Admin will verify your screenshot and UTR shortly.",
      });
    } else {
      res.status(404).json({
        success: false,
        message: "Fee record not found for this student.",
      });
    }
  } catch (err) {
    console.error("Payment Submission Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Database error. Please contact the technical team.",
    });
  }
};

// --- 2. Get Fee Records ---
// I've merged your two versions into one robust function
export const getFees = async (req, res) => {
  try {
    // Try to get ID from params first, then fallback to helper logic
    const enrollmentNo =
      req.params.id || req.user?.enrollment_no || req.user?.id;

    if (!enrollmentNo) {
      return res
        .status(400)
        .json({ success: false, message: "Enrollment number is required" });
    }

    const query = "SELECT * FROM fees WHERE enrollment_no = ?";
    const [rows] = await db.query(query, [enrollmentNo]);

    // Return empty array instead of 404 if no fees exist (prevents frontend crashes)
    res.status(200).json({ success: true, data: rows || [] });
  } catch (err) {
    console.error("Fee Fetch Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Server Error: " + err.message,
    });
  }
};
