// 🛑 THIS IS THE MISSING LINE!
import db from "../../config/db.js";

export const getDashboardSummary = async (req, res) => {
  const { enrollment_no } = req.params;

  // Initialize variables at the top to ensure they are defined
  let attendance = "0";
  let dueFees = "0";
  let pendingTasks = "0";
  let notifications = [];

  try {
    // 1. Attendance Query
    const [attRes] = await db.query(
      "SELECT ROUND((COUNT(CASE WHEN status = 'Present' THEN 1 END) * 100.0 / COUNT(*)), 1) AS avg_att FROM attendance WHERE enrollment_no = ?",
      [enrollment_no],
    );
    attendance = attRes[0]?.avg_att || "0";

    // 2. Fees Query
    const [feeRes] = await db.query(
      "SELECT SUM(total_fees - paid_fees) AS due FROM fees WHERE enrollment_no = ? AND status = 'Unpaid'",
      [enrollment_no],
    );
    dueFees = feeRes[0]?.due || "0";

    // 3. Pending Tasks Query (Using assignment_id as the primary key)
    try {
      const [taskRes] = await db.query(
        `SELECT COUNT(*) AS pending FROM assignments 
         WHERE department = (SELECT department FROM student_profiles WHERE enrollment_no = ?)
         AND assignment_id NOT IN (SELECT assignment_id FROM submissions WHERE enrollment_no = ?)`,
        [enrollment_no, enrollment_no],
      );
      pendingTasks = taskRes[0]?.pending || "0";
    } catch (taskErr) {
      console.error("Task Query Column Mismatch:", taskErr.sqlMessage);
    }

    // 4. Notifications Query (UNION)
    const [notifRes] = await db.query(
      `
      (SELECT title AS message, 'event' AS type, created_at FROM events ORDER BY created_at DESC LIMIT 3)
      UNION
      (SELECT title AS message, 'assignment' AS type, created_at FROM assignments 
       WHERE department = (SELECT department FROM student_profiles WHERE enrollment_no = ?)
       ORDER BY created_at DESC LIMIT 2)
      ORDER BY created_at DESC
      LIMIT 5;
      `,
      [enrollment_no],
    );

    notifications = notifRes.map((n) => ({
      message: n.message,
      type: n.type,
      time: "Just Now",
      color: n.type === "event" ? "#4f46e5" : "#f97316",
    }));

    // --- FINAL SUCCESS RESPONSE ---
    return res.status(200).json({
      success: true,
      stats: {
        attendance,
        dueFees,
        pendingTasks,
        spi: "N/A",
      },
      notifications,
    });
  } catch (err) {
    console.error("Dashboard Global Error:", err);
    return res
      .status(500)
      .json({ success: false, message: "Dashboard engine failed." });
  }
};
