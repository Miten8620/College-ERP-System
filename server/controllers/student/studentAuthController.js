import db from "../../config/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import StudentModel from "../../models/studentmodel.js";

// --- Helper function for scannable code (Internal only) ---
const handleRequest = async (req, res, modelFunc, idParam = null) => {
  try {
    const id = idParam || req.params.id || req.body.enrollment_no;

    if (!id && modelFunc !== StudentModel.getMaterials) {
      return res
        .status(400)
        .json({ success: false, message: "ID is required" });
    }

    const [rows] = await modelFunc(id);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error("Backend Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 1. Multi-Role Unified Login ---

// server/controllers/student/studentAuthController.js

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // 1. Search Student table
    const [students] = await db.query(
      "SELECT * FROM student_details WHERE email = ?",
      [email],
    );
    if (students.length > 0) {
      const user = students[0];
      if (password === user.password) {
        // Use bcrypt.compare here later
        return sendLoginResponse(res, user, "student");
      }
    }

    // 2. Search Faculty table
    const [faculties] = await db.query(
      "SELECT * FROM faculty_details WHERE email = ?",
      [email],
    );
    if (faculties.length > 0) {
      const user = faculties[0];
      if (password === user.password) {
        return sendLoginResponse(res, user, "faculty");
      }
    }

    // 3. Search Admin table
    const [admins] = await db.query(
      "SELECT * FROM admin_users WHERE email = ?",
      [email],
    );
    if (admins.length > 0) {
      const user = admins[0];
      if (password === user.password) {
        return sendLoginResponse(res, user, "admin");
      }
    }

    return res
      .status(401)
      .json({ success: false, message: "Invalid credentials" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Helper function to keep code clean
const sendLoginResponse = (res, user, role) => {
  const token = jwt.sign(
    { id: user.enrollment_no || user.faculty_id || user.id, role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" },
  );
  res.status(200).json({
    success: true,
    token,
    user: { ...user, role }, // This sends the role BACK to the frontend automatically
  });
};

// --- 2. Profile Details (with Dashboard Mapping) ---
export const getProfileDetails = async (req, res) => {
  try {
    const enrollment_no = req.user.enrollment_no || req.user.id;

    if (!enrollment_no) {
      return res
        .status(401)
        .json({ success: false, message: "No enrollment session found." });
    }

    // Mapping 'current_semester' to 'batch' for your Profile.jsx frontend
    const query = `
      SELECT 
        full_name as name, 
        enrollment_no, 
        email, 
        department, 
        current_semester as batch, 
        current_semester as semester, 
        status 
      FROM student_details 
      WHERE enrollment_no = ?`;

    const [rows] = await db.execute(query, [enrollment_no]);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Student record not found." });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Profile Database Error:", error.message);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// --- 3. Basic Profile Retrieval ---
export const getProfile = (req, res) =>
  handleRequest(req, res, StudentModel.getProfile);
