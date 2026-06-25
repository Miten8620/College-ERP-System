import db from "../../config/db.js";

// --- 1. Get Pending Achievements (HOD Logic) ---
export const getPendingAchievements = async (req, res) => {
  try {
    // We are passing the HOD's name or department from the URL if needed
    const hodName = req.params.hodName;

    // 🛑 THE FIX: Make sure we JOIN with 'student_details', not 'students'
    const [achievements] = await db.execute(`
      SELECT a.*, s.full_name, s.department 
      FROM student_achievements a
      JOIN student_details s ON a.enrollment_no = s.enrollment_no
      WHERE a.status = 'Pending'
      ORDER BY a.created_at DESC
    `);

    res.status(200).json({ success: true, data: achievements });
  } catch (error) {
    // This console.log is your best friend for debugging!
    console.error("FACULTY FETCH ERROR:", error.message);
    res.status(500).json({ success: false, message: "Database query failed" });
  }
};

// --- 2. Verify or Reject Achievement ---
export const verifyAchievement = async (req, res) => {
  const achievementId = req.params.id;
  const { status, remarks } = req.body; // "Verified" or "Rejected"

  try {
    await db.execute(
      "UPDATE student_achievements SET status = ?, remarks = ? WHERE id = ?",
      [status, remarks || "Processed by Faculty", achievementId],
    );
    res
      .status(200)
      .json({ success: true, message: `Achievement ${status} successfully` });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};

// --- 3. Upload Student Marks ---
export const uploadMarks = async (req, res) => {
  const {
    enrollment_no,
    semester,
    subject_name,
    marks_obtained,
    total_marks,
    faculty_name,
  } = req.body;

  try {
    await db.execute(
      "INSERT INTO student_results (enrollment_no, semester, subject_name, marks_obtained, total_marks, faculty_uploaded) VALUES (?, ?, ?, ?, ?, ?)",
      [
        enrollment_no,
        semester,
        subject_name,
        marks_obtained,
        total_marks || 100,
        faculty_name,
      ],
    );
    res
      .status(200)
      .json({ success: true, message: "Marks uploaded successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};
