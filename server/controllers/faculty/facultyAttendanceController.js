import db from "../../config/db.js";

// --- 1. Mark Attendance (Bulk Insert) ---
export const markAttendance = async (req, res) => {
  try {
    // Destructure everything sent from your frontend
    const { subject_id, subject_name, records, date } = req.body;

    // Fallback to today's date if 'date' is not provided
    const attendanceDate = date || new Date().toISOString().split("T")[0];

    if (!subject_id || !records || Object.keys(records).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Subject ID and student records are required.",
      });
    }

    // Convert object { enrollment: status } to array of arrays for bulk insert
    // Matches schema: [enrollment_no, subject_id, status, date, subject]
    const values = Object.entries(records).map(([enrollment, status]) => [
      enrollment,
      subject_id,
      status,
      date,
      subject_name || "", // Store the full subject name for readability
    ]);

    // Added ON DUPLICATE KEY UPDATE to prevent errors on re-submission
    const query = `
      INSERT INTO attendance (enrollment_no, subject_id, status, date, subject) 
      VALUES ? 
      ON DUPLICATE KEY UPDATE status = VALUES(status)`;

    // 🛑 CRITICAL: Use db.query for bulk inserts (db.execute doesn't support nested arrays)
    await db.query(query, [values]);

    res.status(200).json({
      success: true,
      message: `Attendance for ${subject_id} marked successfully!`,
    });
  } catch (err) {
    console.error("Attendance SQL Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Database Error: " + err.message,
    });
  }
};

// --- 2. Get Students By Department ---
export const getStudentsByDept = async (req, res) => {
  try {
    const { dept } = req.params;

    if (!dept) {
      return res.status(400).json({
        success: false,
        message: "Department is required.",
      });
    }

    const query = `
      SELECT enrollment_no, full_name, email, department 
      FROM student_details 
      WHERE department = ? 
      ORDER BY enrollment_no ASC`;

    const [rows] = await db.execute(query, [dept]);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    console.error("Backend Student Fetch Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Database Error: " + error.message,
    });
  }
};
