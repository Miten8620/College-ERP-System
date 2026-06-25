import db from "../../config/db.js";
import multer from "multer";
import fs from "fs";

// --- 1. Multer Configuration ---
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

export const studentLeaveUpload = multer({ storage });

// --- 2. Apply for Leave ---
export const applyLeave = async (req, res) => {
  const { enrollment_no, reason, from_date, to_date } = req.body;
  const attachment = req.file ? req.file.filename : null;

  if (!enrollment_no || !reason || !from_date || !to_date) {
    return res
      .status(400)
      .json({ success: false, message: "All fields are required" });
  }

  try {
    const query =
      "INSERT INTO leaves (enrollment_no, reason, from_date, to_date, attachment, status) VALUES (?, ?, ?, ?, ?, 'Pending')";

    await db.execute(query, [
      enrollment_no,
      reason,
      from_date,
      to_date,
      attachment,
    ]);

    res.status(200).json({
      success: true,
      message: "Leave applied successfully",
      fileSaved: attachment,
    });
  } catch (error) {
    console.error("Database Error:", error.message);
    res
      .status(500)
      .json({
        success: false,
        message: "Database Error",
        error: error.message,
      });
  }
};

// --- 3. Get Leave Status ---
export const getLeaves = async (req, res) => {
  const enrollment_no = req.params.id;
  try {
    const query = `
      SELECT * FROM leaves 
      WHERE enrollment_no = ? 
      AND NOT (
        status = 'Approved' 
        AND STR_TO_DATE(to_date, '%d/%m/%Y') < CURDATE()
      )
      ORDER BY id DESC`;

    const [rows] = await db.execute(query, [enrollment_no]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Database Error",
        error: error.message,
      });
  }
};

// --- 4. Delete Leave ---
export const deleteLeave = async (req, res) => {
  const leaveId = req.params.id;
  if (!leaveId) {
    return res
      .status(400)
      .json({ success: false, message: "Leave ID is required" });
  }
  try {
    const query = "DELETE FROM leaves WHERE id = ?";
    const [result] = await db.execute(query, [leaveId]);
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Leave record not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "Leave record deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({
        success: false,
        message: "Database Error",
        error: error.message,
      });
  }
};
