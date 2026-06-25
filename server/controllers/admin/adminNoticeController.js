import db from "../../config/db.js";

// --- 1. Post a New Notice ---
export const postNotice = async (req, res) => {
  try {
    const { title, content, target_role } = req.body;

    // Fallback to "Admin" if req.user isn't populated yet
    const posted_by = req.user?.full_name || "Admin";

    const query =
      "INSERT INTO global_notices (title, content, target_role, posted_by) VALUES (?, ?, ?, ?)";

    await db.query(query, [title, content, target_role || "all", posted_by]);

    res.status(201).json({
      success: true,
      message: "Notice published successfully",
    });
  } catch (err) {
    console.error("Post Notice Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Database error: " + err.message,
    });
  }
};

// --- 2. Get Filtered Notices (For Dashboard Cards) ---
export const getActiveNotices = async (req, res) => {
  try {
    const userRole = req.user?.role || "everyone";

    // Logic: Show notices targeted specifically to the user's role OR to everyone
    const query = `
      SELECT * FROM global_notices 
      WHERE target_role = 'everyone' OR target_role = 'all' OR target_role = ? 
      ORDER BY created_at DESC 
      LIMIT 5`;

    const [notices] = await db.query(query, [userRole]);
    res.status(200).json({ success: true, data: notices });
  } catch (err) {
    console.error("Active Notices Error:", err.message);
    res.status(500).json({
      success: false,
      message: "Database Error: " + err.message,
    });
  }
};

// --- 3. Get All Notices (Admin Management View) ---
export const getNotices = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM global_notices ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Database query failed: " + err.message,
    });
  }
};

// --- 4. Delete a Notice ---
export const deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query("DELETE FROM global_notices WHERE notice_id = ?", [id]);

    res.status(200).json({
      success: true,
      message: "Notice deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Database Error: " + err.message,
    });
  }
};
