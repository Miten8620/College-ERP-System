import db from "../../config/db.js";

// --- 1. Admin gets all Faculty Leaves ---
export const getFacultyLeaveApplications = async (req, res) => {
  try {
    // Fetches leaves, putting "Pending" ones at the very top of the list
    const query = `
      SELECT * FROM faculty_leaves 
      ORDER BY CASE WHEN status = 'Pending' THEN 1 ELSE 2 END, id DESC
    `;
    const [rows] = await db.execute(query);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error("Admin Fetch Error:", error.message);
    res
      .status(500)
      .json({
        success: false,
        message: "Database Error",
        error: error.message,
      });
  }
};

// --- 2. Admin Approves/Rejects Faculty Leave ---
export const reviewFacultyLeave = async (req, res) => {
  const leaveId = req.params.id;
  const { status, remarks } = req.body; // e.g., "Approved", "Take care!"

  try {
    const query =
      "UPDATE faculty_leaves SET status = ?, remarks = ? WHERE id = ?";
    await db.execute(query, [
      status,
      remarks || "Processed by Principal/Admin",
      leaveId,
    ]);

    res.status(200).json({
      success: true,
      message: `Faculty leave marked as ${status}`,
    });
  } catch (error) {
    console.error("Admin Review Error:", error.message);
    res
      .status(500)
      .json({
        success: false,
        message: "Database Error",
        error: error.message,
      });
  }
};
