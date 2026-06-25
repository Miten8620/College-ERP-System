import db from "../../config/db.js"; // 1. Swapped require for import + added .js
import StudentModel from "../../models/studentmodel.js";
// --- Helper function for scannable code (Internal only) ---
const handleRequest = async (req, res, modelFunc, idParam = null) => {
  try {
    const id = idParam || req.params.id || req.body.enrollment_no;
    const [rows] = await modelFunc(id);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 1. Get All Assignments (With Debug Fallback) ---
export const getStudentAssignments = async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM assignments");

    if (rows.length === 0) {
      // Keeping your smart fallback for testing the frontend
      return res.status(200).json({
        success: true,
        data: [
          {
            assignment_id: 999,
            title: "DATABASE IS EMPTY TEST",
            status: "Pending",
          },
        ],
      });
    }

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 2. Submit Assignment (Handles Resubmissions) ---
export const submitAssignment = async (req, res) => {
  try {
    const { enrollment_no, assignment_id } = req.body;
    const filePath = req.file ? req.file.path : null;

    if (!filePath) {
      return res.status(400).json({ success: false, message: "Upload failed" });
    }

    // Using ON DUPLICATE KEY UPDATE so students can fix/update their uploads
    const query = `
      INSERT INTO assignment_submissions (assignment_id, enrollment_no, file_path) 
      VALUES (?, ?, ?) 
      ON DUPLICATE KEY UPDATE file_path = VALUES(file_path)`;

    await db.execute(query, [assignment_id, enrollment_no, filePath]);

    res.status(200).json({
      success: true,
      message: "Submitted to Cloudinary!",
    });
  } catch (error) {
    console.error("Assignment Upload Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 3. Model Wrapper ---
export const getAssignments = (req, res) =>
  handleRequest(req, res, StudentModel.getAssignments);
