import db from "../../config/db.js";
import StudentModel from "../../models/studentmodel.js";

// --- Internal Helper Function ---
const handleRequest = async (req, res, modelFunc, idParam = null) => {
  try {
    const id = idParam || req.params.id || req.body.enrollment_no;
    const [rows] = await modelFunc(id);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 1. Get Specific Result (By Params) ---
export const getMyResult = async (req, res) => {
  const { enrollmentNo } = req.params;
  try {
    // 👈 THE FIX: Added subject_name, subject_id, and semester to the query
    const query = `
      SELECT subject_name, subject_id, semester, mid_sem, viva, submission, end_sem, total_percentage 
      FROM grades 
      WHERE enrollment_no = ? 
      ORDER BY semester DESC LIMIT 1`;

    const [rows] = await db.execute(query, [enrollmentNo]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Result not declared yet.",
      });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Result Fetch Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error while fetching result.",
    });
  }
};

// --- 2. Get Full Marksheet History (For logged-in user) ---
export const getMarksheetData = async (req, res) => {
  try {
    // Ensuring we get the enrollment number from the authenticated token
    const enrollment_no = req.user.enrollment_no || req.user.id;

    // 👈 THE FIX: Pulling subject_name so the frontend table isn't empty
    // Also added "ORDER BY semester ASC" to keep the transcript organized
    const query = `
      SELECT subject_name, subject_id, semester, mid_sem, viva, submission, end_sem, total_percentage 
      FROM grades 
      WHERE enrollment_no = ? 
      ORDER BY semester ASC, subject_id ASC`;

    const [rows] = await db.execute(query, [enrollment_no]);

    // We also calculate a "Semester SPI" helper here if you want (Total Avg)
    const totalSpi =
      rows.length > 0
        ? (
            rows.reduce(
              (acc, curr) => acc + parseFloat(curr.total_percentage),
              0,
            ) /
            (rows.length * 10)
          ).toFixed(2)
        : 0;

    res.status(200).json({
      success: true,
      data: rows || [],
      spi: totalSpi, // Sending this for your SPI box in the frontend
    });
  } catch (error) {
    console.error("Marksheet History Error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Error loading academic history." });
  }
};

// --- 3. Model Wrapper ---
export const getMarks = (req, res) =>
  handleRequest(req, res, StudentModel.getMarks);
