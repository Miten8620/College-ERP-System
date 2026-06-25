import db from "../../config/db.js"; // 1. Added .js
import StudentModel from "../../models/studentmodel.js";

// --- Helper Function (Internal use only, so no 'export' needed) ---
const handleRequest = async (req, res, modelFunc, idParam = null) => {
  try {
    const id = idParam || req.params.id || req.body.enrollment_no;
    const [rows] = await modelFunc(id);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 1. Attendance Statistics ---
export const getAttendanceStats = async (req, res) => {
  try {
    const enrollment_no = req.user.enrollment_no || req.user.id;
    if (!enrollment_no) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated correctly",
      });
    }

    const query = `
      SELECT 
        subject_id, 
        COUNT(*) as total_classes, 
        SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as attended_classes, 
        ROUND((SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) / COUNT(*)) * 100, 2) as percentage 
      FROM attendance 
      WHERE enrollment_no = ? 
      GROUP BY subject_id`;

    const [rows] = await db.execute(query, [enrollment_no]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error("STUDENT ATTENDANCE ERROR:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Unified Student Timetable Fetcher
export const getStudentTimetable = async (req, res) => {
  try {
    // We get these from query params (e.g., /timetable?dept=Computer Engineering&sem=1)
    const { dept, sem } = req.query;

    if (!dept || !sem) {
      return res.status(400).json({
        success: false,
        message: "Department and Semester are required to view the timetable.",
      });
    }

    const query = `
      SELECT 
        id,
        day, 
        subject_name, 
        faculty_name, 
        designation,
        TIME_FORMAT(start_time, '%H:%i') as start_time, 
        TIME_FORMAT(end_time, '%H:%i') as end_time, 
        room_no 
      FROM timetable 
      WHERE TRIM(department) = TRIM(?) 
      AND semester = ?
      ORDER BY FIELD(day, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'), start_time ASC`;

    const [rows] = await db.execute(query, [dept, sem]);

    console.log(
      `[Timetable] Dept: ${dept} | Sem: ${sem} | Found: ${rows.length} sessions`,
    );

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Student Timetable Error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch timetable" });
  }
};
// --- 4. Model-Based Requests (Using the Helper) ---
export const getAttendance = (req, res) =>
  handleRequest(req, res, StudentModel.getAttendance);

export const getMaterials = (req, res) =>
  handleRequest(req, res, StudentModel.getMaterials, "all");

// --- 5. AI Academic Predictor (Feature A) ---
export const getAIPrediction = async (req, res) => {
  try {
    const enrollment_no = req.user.enrollment_no || req.user.id;

    const gradeQuery = `SELECT AVG(total_percentage) as avg_marks FROM grades WHERE enrollment_no = ?`;
    const attendanceQuery = `
      SELECT 
        COUNT(*) as total_classes, 
        SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as attended_classes 
      FROM attendance 
      WHERE enrollment_no = ?`;

    // 🛑 CHANGE: Removed nested destructuring to prevent crashes on empty results
    const [gradeRows] = await db.execute(gradeQuery, [enrollment_no]);
    const [attnRows] = await db.execute(attendanceQuery, [enrollment_no]);

    const avgMarks = gradeRows[0]?.avg_marks || 0;
    const totalClasses = attnRows[0]?.total_classes || 0;
    const attendedClasses = attnRows[0]?.attended_classes || 0;
    const attendancePct =
      totalClasses > 0 ? (attendedClasses / totalClasses) * 100 : 0;

    // AI Logic: If no marks yet, we predict based 100% on attendance behavior
    let prediction = 0;
    if (avgMarks === 0) {
      prediction = attendancePct; // Prediction based on discipline
    } else {
      prediction = avgMarks * 0.7 + attendancePct * 0.3;
    }

    let recommendation =
      "Keep attending classes to improve your prediction accuracy!";
    let statusColor = "#4A90E2";

    if (prediction > 0 && prediction < 40) {
      recommendation = "Alert: Low engagement detected. Focus on submissions.";
      statusColor = "#E74C3C";
    } else if (prediction >= 75) {
      recommendation =
        "Great job! You are maintaining high academic standards.";
      statusColor = "#2ECC71";
    }

    res.status(200).json({
      success: true,
      data: {
        predicted_score: prediction.toFixed(2),
        attendance_impact: attendancePct.toFixed(2),
        recommendation,
        theme_color: statusColor,
      },
    });
  } catch (error) {
    console.error("AI ENGINE ERROR:", error);
    res.status(500).json({
      success: false,
      message: "AI Engine is warming up. Try again later.",
    });
  }
};
