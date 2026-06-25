import db from "../../config/db.js";

// --- 1. Institutional Finance: Add Record ---
export const addFinanceRecord = async (req, res) => {
  try {
    const {
      event_name,
      category,
      department,
      amount,
      transaction_type,
      description,
      bill_no,
    } = req.body;

    const admin_id = req.user?.id || 1;
    const finalAmount = parseFloat(amount) || 0.0;

    const query = `
      INSERT INTO budget_logs 
      (admin_id, event_name, category, department, amount, transaction_type, bill_no, description) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await db.query(query, [
      admin_id,
      event_name || "General Purchase",
      category || "General",
      department || "All",
      finalAmount,
      transaction_type || "Expense",
      bill_no || "N/A",
      description || "",
    ]);

    res
      .status(201)
      .json({ success: true, message: "Institutional Record Added!" });
  } catch (err) {
    console.error("Finance SQL Error:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Database Error: " + err.message });
  }
};

// --- 2. Finance Summary (Income vs Expense) ---
export const getFinanceSummary = async (req, res) => {
  try {
    const query = `
      SELECT 
        category, 
        SUM(CASE WHEN transaction_type = 'Income' THEN amount ELSE 0 END) as total_income, 
        SUM(CASE WHEN transaction_type = 'Expense' THEN amount ELSE 0 END) as total_expense 
      FROM budget_logs 
      GROUP BY category`;

    const [rows] = await db.query(query);
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: "Database query failed" });
  }
};

// --- 3. Full Transaction History ---
export const getFinanceHistory = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM budget_logs ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, history: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- 4. Delete Finance Log ---
export const deleteFinanceRecord = async (req, res) => {
  try {
    await db.query("DELETE FROM budget_logs WHERE log_id = ?", [req.params.id]);
    res.status(200).json({ success: true, message: "Record deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- 5. Student Fee Management: List All (Ensure Screenshot is included) ---
export const getFeeSummary = async (req, res) => {
  try {
    // We fetch all columns including payment_screenshot
    const [rows] = await db.query(
      "SELECT * FROM fees ORDER BY payment_date DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- 6. Fee Audit: Updated with Rejection Logic ---
export const updateFeeStatus = async (req, res) => {
  const { id, enrollment_no, status } = req.body;

  try {
    const query = `
      UPDATE fees 
      SET status = ?, 
          paid_fees = CASE WHEN ? = 'Verified' THEN total_fees ELSE 0 END,
          transaction_id = CASE WHEN ? = 'Rejected' THEN NULL ELSE transaction_id END,
          payment_screenshot = CASE WHEN ? = 'Rejected' THEN NULL ELSE payment_screenshot END
      WHERE id = ? AND enrollment_no = ?`;

    // If Rejected, we clear the UTR and Screenshot so the student can try again
    const [result] = await db.query(query, [
      status,
      status,
      status,
      status,
      id,
      enrollment_no,
    ]);

    if (result.affectedRows > 0) {
      res
        .status(200)
        .json({ success: true, message: `Student record marked as ${status}` });
    } else {
      res.status(404).json({ success: false, message: "Record not found" });
    }
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Server error during audit" });
  }
};

// --- 7. Direct Student Fee Update (Admin Portal) ---
export const updateStudentFee = async (req, res) => {
  try {
    const {
      enrollment_no,
      student_name,
      category,
      total_amount,
      paid_amount,
      transaction_id,
    } = req.body;

    let status = "Pending";
    if (parseFloat(paid_amount) >= parseFloat(total_amount)) status = "Paid";
    else if (parseFloat(paid_amount) > 0) status = "Partial";

    const query = `
      INSERT INTO fees 
        (enrollment_no, student_name, category, total_fees, paid_fees, status, transaction_id, payment_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE())
      ON DUPLICATE KEY UPDATE 
        paid_fees = VALUES(paid_fees), 
        status = VALUES(status),
        transaction_id = VALUES(transaction_id),
        payment_date = CURDATE()
    `;

    await db.query(query, [
      enrollment_no,
      student_name,
      category,
      total_amount,
      paid_amount,
      status,
      transaction_id,
    ]);

    res.status(200).json({
      success: true,
      message: `Fees status for ${enrollment_no} updated successfully!`,
    });
  } catch (err) {
    console.error("Update Student Fee Error:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Database Error: " + err.message });
  }
};
