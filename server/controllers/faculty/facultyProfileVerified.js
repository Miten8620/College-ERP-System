// controllers/facultyController.js
import db from "../../config/db.js";

// 1. Get all students waiting for verification
export async function getPendingProfiles(req, res) {
  try {
    const [rows] = await db.query(
      "SELECT * FROM student_profiles WHERE profile_status = 'Pending' ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// 2. Action: Verify or Reject
export async function auditProfile(req, res) {
  const { enrollment_no, status, remarks } = req.body;
  // status should be 'Verified' or 'Rejected'

  try {
    const sql = `
      UPDATE student_profiles 
      SET profile_status = ?, faculty_remarks = ? 
      WHERE enrollment_no = ?`;

    await db.query(sql, [status, remarks || null, enrollment_no]);

    res.status(200).json({
      success: true,
      message: `Student ${enrollment_no} has been ${status}.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}
