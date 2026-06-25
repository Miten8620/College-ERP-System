import db from "../../config/db.js"; // 1. Added .js extension

// --- STUDENT MANAGEMENT ---

// 1. Get All Registered Students
export const getAllStudents = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM student_details ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    console.error("Get Students Error:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Database Error: " + err.message });
  }
};

// 2. Add New Student (With Unique Check)
export const addStudent = async (req, res) => {
  const { id, full_name, email, department, semester } = req.body;

  try {
    // Check if Enrollment Number already exists in student_details
    const [existing] = await db.execute(
      "SELECT enrollment_no FROM student_details WHERE enrollment_no = ?",
      [id],
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Enrollment No ${id} is already registered to another student.`,
      });
    }

    // Insert into student_details
    const query = `
      INSERT INTO student_details (enrollment_no, full_name, email, department, current_semester, password) 
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    // Using a default password hash or '123456' as per your original logic
    await db.execute(query, [
      id,
      full_name,
      email,
      department,
      semester,
      "123456",
    ]);

    res.status(201).json({ success: true, message: "Student record secured!" });
  } catch (error) {
    console.error("Add Student SQL Error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Database error during registration." });
  }
};

// 3. Remove Student
export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM student_details WHERE enrollment_no = ?", [id]);

    res.status(200).json({ success: true, message: "Student removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// --- FACULTY MANAGEMENT ---

// 4. Get All Faculty
export const getFaculty = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM faculty_details ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Database Error: " + err.message });
  }
};

// 5. Add New Faculty
export const addFaculty = async (req, res) => {
  try {
    const { id, full_name, email, department } = req.body;

    const query = `
      INSERT INTO faculty_details (faculty_id, full_name, email, department, password) 
      VALUES (?, ?, ?, ?, 'Password123')
    `;

    await db.query(query, [id, full_name, email, department || "General"]);

    res
      .status(201)
      .json({ success: true, message: "Faculty Registered Successfully" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Database Error: " + err.message });
  }
};

// 6. Remove Faculty
export const deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query("DELETE FROM faculty_details WHERE faculty_id = ?", [id]);

    res
      .status(200)
      .json({ success: true, message: "Faculty record deleted successfully" });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error: " + err.message,
    });
  }
};
