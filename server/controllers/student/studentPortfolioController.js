import db from "../../config/db.js";

// ==========================================
// 1. GET MY PORTFOLIO (Marks & Verified Achievements)
// Used on the StudentPortfolio.jsx page
// ==========================================
export const getMyPortfolio = async (req, res) => {
  const enrollment_no = req.params.enrollment_no;

  try {
    const [marks] = await db.execute(
      "SELECT * FROM student_results WHERE enrollment_no = ? ORDER BY semester DESC",
      [enrollment_no],
    );

    const [achievements] = await db.execute(
      "SELECT * FROM student_achievements WHERE enrollment_no = ? AND status = 'Verified' ORDER BY created_at DESC",
      [enrollment_no],
    );

    res.status(200).json({ success: true, data: { marks, achievements } });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};

// ==========================================
// 2. UPLOAD NEW ACHIEVEMENT
// Used on the StudentAchievements.jsx page
// ==========================================
export const uploadAchievement = async (req, res) => {
  try {
    const { enrollment_no, title, category, level } = req.body;
    const proof_document = req.file ? req.file.filename : null;

    if (!enrollment_no || !proof_document) {
      return res
        .status(400)
        .json({ success: false, message: "Missing data or file" });
    }

    const [result] = await db.execute(
      "INSERT INTO student_achievements (enrollment_no, title, category, level, proof_document) VALUES (?, ?, ?, ?, ?)",
      [enrollment_no, title, category, level, proof_document],
    );

    res.status(200).json({ success: true, message: "Submitted successfully!" });
  } catch (error) {
    console.error("UPLOAD ERROR:", error.message); // 👈 Check your Node terminal for this!
    res
      .status(500)
      .json({ success: false, message: "Server error during upload" });
  }
};

// ==========================================
// 3. GET MY UPLOAD HISTORY (Pending, Verified, Rejected)
// Used on the StudentAchievements.jsx page tracker
// ==========================================
export const getMyAchievementHistory = async (req, res) => {
  const enrollment_no = req.params.enrollment_no;
  try {
    const [history] = await db.execute(
      "SELECT * FROM student_achievements WHERE enrollment_no = ? ORDER BY created_at DESC",
      [enrollment_no],
    );
    res.status(200).json({ success: true, data: history });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};
