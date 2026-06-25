// server/controllers/noticeController.js

export const getActiveNotices = async (req, res) => {
  try {
    // req.user.role is set by your verifyToken middleware (student, faculty, or admin)
    const userRole = req.user.role;

    // Fetch notices that are for 'everyone' OR match the user's specific role
    const query = `
      SELECT * FROM global_notices 
      WHERE target_role = 'everyone' OR target_role = ? 
      ORDER BY created_at DESC 
      LIMIT 5
    `;

    const [notices] = await db.query(query, [userRole]);
    res.status(200).json({ success: true, data: notices });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
