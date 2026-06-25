import db from "../../config/db.js";

// --- 1. Admin Dashboard Stats ---
export const getAdminStats = async (req, res) => {
  try {
    // Parallel queries to keep the dashboard fast
    const [studentCount] = await db.query(
      "SELECT COUNT(*) as count FROM student_details",
    );
    const [facultyCount] = await db.query(
      "SELECT COUNT(*) as count FROM faculty_details",
    );
    const [deptCount] = await db.query(
      "SELECT COUNT(*) as count FROM department_master",
    );
    const [budgetSum] = await db.query(
      "SELECT SUM(amount) as total FROM budget_logs WHERE transaction_type = 'Income'",
    );

    res.json({
      success: true,
      data: {
        students: studentCount[0].count,
        faculty: facultyCount[0].count,
        departments: deptCount[0].count,
        revenue: budgetSum[0].total || 0,
      },
    });
  } catch (err) {
    console.error("Stats Query Error:", err);
    res.status(500).json({ success: false, message: "Database query failed" });
  }
};

// --- 2. Generic User Deletion ---
export const deleteUser = async (req, res) => {
  const { type, id } = req.params;

  // Dynamic table and column selection
  const table = type === "student" ? "student_details" : "faculty_details";
  const idColumn = type === "student" ? "enrollment_no" : "faculty_id";

  try {
    // Using .execute for parameter safety
    await db.execute(`DELETE FROM ${table} WHERE ${idColumn} = ?`, [id]);

    res.status(200).json({
      success: true,
      message: `${type} deleted successfully`,
    });
  } catch (error) {
    console.error(`Error deleting ${type}:`, error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 3. Event Review (Approval/Rejection) ---
export const reviewEventRequest = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;

  try {
    await db.query(
      "UPDATE events SET status = ?, remarks = ? WHERE event_id = ?",
      [status, remarks, id],
    );

    res.status(200).json({
      success: true,
      message: `Event ${status} successfully`,
    });
  } catch (error) {
    console.error("Event Review Error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};
