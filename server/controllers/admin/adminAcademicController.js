import db from "../../config/db.js"; // 1. Added .js extension

// --- 1. Add New Course ---
export const addCourse = async (req, res) => {
  try {
    const { course_code, course_name, credits } = req.body;

    // Simple Validation
    if (!course_code || !course_name || !credits) {
      return res
        .status(400)
        .json({ success: false, message: "All fields required" });
    }

    const query =
      "INSERT INTO academic_courses (course_code, course_name, credits) VALUES (?, ?, ?)";

    await db.query(query, [course_code, course_name, credits]);

    res.status(201).json({
      success: true,
      message: "Course registered successfully",
    });
  } catch (err) {
    console.error("Course Addition Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Database Error: " + err.message,
    });
  }
};

// --- 2. List All Courses ---
export const getCourses = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM academic_courses ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error("Fetch Courses Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Could not fetch courses",
    });
  }
};

// --- 3. Delete a Course ---
export const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params; // Extracting ID for clarity

    await db.query("DELETE FROM academic_courses WHERE course_id = ?", [id]);

    res.status(200).json({
      success: true,
      message: "Course deleted",
    });
  } catch (err) {
    console.error("Delete Course Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Could not delete course",
    });
  }
};
