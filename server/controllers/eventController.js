import db from "../config/db.js"; // 1. Swapped require for import

// 2. Changed to 'export const' so it can be picked up by the routes
export const getActiveEvents = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM events WHERE status = 'active' ORDER BY created_at DESC",
    );
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    console.error("Error fetching events:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 3. Changed to 'export const'
export const addEvent = async (req, res) => {
  const { title, link } = req.body;

  // Simple Validation (Keeping your logic)
  if (!title || !link) {
    return res
      .status(400)
      .json({ success: false, message: "Title and Link are required" });
  }

  try {
    const sql =
      "INSERT INTO events (title, link, status) VALUES (?, ?, 'active')";
    await db.query(sql, [title, link]);

    res
      .status(201)
      .json({ success: true, message: "Event Added Successfully!" });
  } catch (error) {
    console.error("Error adding event:", error);
    res.status(500).json({ success: false, message: "Database Error" });
  }
};

// REMOVED: module.exports = { getActiveEvents, addEvent };
