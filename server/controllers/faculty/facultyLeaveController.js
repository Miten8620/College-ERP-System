import db from "../../config/db.js";
import multer from "multer";
import path from "path";
import fs from "fs";

// 1. Storage Configuration with Auto-Folder Creation
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = "uploads/leaves/";
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

export const leaveUpload = multer({ storage }); // Renamed to avoid conflicts in routes

// --- 1. Apply for Leave (Faculty) ---
export const applyFacultyLeave = async (req, res) => {
  try {
    const { faculty_id, reason, from_date, to_date } = req.body;
    const attachment = req.file ? req.file.filename : null;

    if (!faculty_id || !reason || !from_date || !to_date) {
      return res
        .status(400)
        .json({ success: false, message: "Required fields are missing" });
    }

    const query = `INSERT INTO faculty_leaves (faculty_id, reason, from_date, to_date, attachment, status) VALUES (?, ?, ?, ?, ?, 'Pending')`;
    await db.execute(query, [
      faculty_id,
      reason,
      from_date,
      to_date,
      attachment,
    ]);

    res.status(200).json({
      success: true,
      message: "Leave applied successfully",
      fileSavedAs: attachment,
    });
  } catch (error) {
    console.error("🔥 DATABASE ERROR:", error.message);
    res.status(500).json({ success: false, message: "Database failure" });
  }
};

// --- 2. Get Faculty's Own Leaves (THE MISSING FUNCTION) ---
export const getFacultyLeaves = async (req, res) => {
  const faculty_id = req.params.id;
  try {
    const query =
      "SELECT * FROM faculty_leaves WHERE faculty_id = ? ORDER BY id DESC";
    const [rows] = await db.execute(query, [faculty_id]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};

// --- 3. Delete Faculty Leave ---
export const deleteFacultyLeave = async (req, res) => {
  const leaveId = req.params.id;
  try {
    const query = "DELETE FROM faculty_leaves WHERE id = ?";
    await db.execute(query, [leaveId]);
    res
      .status(200)
      .json({ success: true, message: "Leave deleted successfully" });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};

// --- 4. Get Student Leaves (Filtered for HODs) ---
export const getLeaveApplications = async (req, res) => {
  const facultyName = req.params.id; // Get the ID from the URL

  try {
    // 1. Find out WHO this faculty member is (Role & Department)
    const [facultyDetails] = await db.execute(
      "SELECT work_role, department FROM faculty_details WHERE full_name = ?",
      [facultyName],
    );

    if (facultyDetails.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Faculty not found" });
    }

    const { work_role, department } = facultyDetails[0];

    // 2. Security Check: Are they an HOD?
    if (work_role !== "HOD") {
      // If they are just a normal professor, return an empty array.
      // They don't have permission to see or approve leaves.
      return res.status(200).json({
        success: true,
        data: [],
        message: "Only Head of Departments (HOD) can review leaves.",
      });
    }

    // 3. The Smart Query: Only fetch students matching the HOD's department!
    const query = `
      SELECT l.*, s.full_name, s.department 
      FROM leaves l
      JOIN student_details s ON l.enrollment_no = s.enrollment_no
      WHERE s.department = ?
      ORDER BY CASE WHEN l.status = 'Pending' THEN 1 ELSE 2 END, l.id DESC
    `;

    // Pass the HOD's department into the query
    const [rows] = await db.execute(query, [department]);

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error("Faculty Review Fetch Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};

// --- 5. Review Student Leave ---
export const reviewLeave = async (req, res) => {
  const leaveId = req.params.id;
  const { status, remarks } = req.body; // "Approved" or "Rejected"

  try {
    const query = "UPDATE leaves SET status = ?, remarks = ? WHERE id = ?";
    await db.execute(query, [
      status,
      remarks || "Processed by Faculty",
      leaveId,
    ]);

    res
      .status(200)
      .json({ success: true, message: `Student leave ${status} successfully` });
  } catch (error) {
    console.error("Faculty Review Action Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Database Error",
      error: error.message,
    });
  }
};
