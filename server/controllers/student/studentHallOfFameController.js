import db from "../../config/db.js";

// ==========================================
// GET HALL OF FAME (Global College Data)
// ==========================================
export const getHallOfFame = async (req, res) => {
  try {
    // 1. Fetch Verified Achievements
    const [achievements] = await db.execute(`
      SELECT a.*, s.full_name, s.department 
      FROM student_achievements a
      JOIN student_details s ON a.enrollment_no = s.enrollment_no
      WHERE a.status = 'Verified' 
      ORDER BY a.created_at DESC
    `);

    // 2. Fetch Top Scorers (Simplified to avoid GROUP BY errors)
    const [topScorers] = await db.execute(`
      SELECT r.enrollment_no, s.full_name, s.department, r.semester, r.marks_obtained
      FROM student_results r
      JOIN student_details s ON r.enrollment_no = s.enrollment_no
      ORDER BY r.marks_obtained DESC
      LIMIT 10
    `);

    res.status(200).json({ success: true, data: { achievements, topScorers } });
  } catch (error) {
    console.error("CRITICAL BACKEND ERROR:", error.message); // 👈 This will show the real error in your Node terminal
    res.status(500).json({ success: false, message: "Database query failed" });
  }
};
