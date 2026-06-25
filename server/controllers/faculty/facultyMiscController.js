import db from "../../config/db.js";
// 1. Changed to ESM import and added .js extension
import FacultyModel from "../../models/facultyModel.js";

// 2. Changed exports.getLeaveApplications to export const
export const getLeaveApplications = async (req, res) => {
  try {
    const [rows] = await db.execute(`
            SELECT l.*, s.full_name, s.enrollment_no 
            FROM leaves l JOIN student_details s ON l.enrollment_no = s.enrollment_no
            WHERE l.to_date >= CURDATE() ORDER BY l.from_date ASC`);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const reviewLeave = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body;
  try {
    await db.execute(
      "UPDATE leaves SET status = ?, remarks = ?, reviewed_by = ? WHERE id = ?",
      [status, remarks, req.user.id, id],
    );
    res
      .status(200)
      .json({ success: true, message: `Leave ${status} successfully` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 1. POST NEW EVENT ---
export const postEvent = async (req, res) => {
  try {
    const { title, description, event_date, form_link } = req.body;

    // 🛑 CRITICAL: We use req.user.id from the token.
    // If your token uses 'userId', change this to req.user.userId
    const facultyId = req.user.id;

    const query =
      "INSERT INTO events (title, description, event_date, posted_by, form_link) VALUES (?, ?, ?, ?, ?)";

    await db.execute(query, [
      title,
      description,
      event_date,
      facultyId,
      form_link,
    ]);

    res
      .status(200)
      .json({ success: true, message: "Event posted successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyEvents = async (req, res) => {
  try {
    // 🛑 Check: If history is empty, console.log(req.user) to see the actual ID key
    const facultyId = req.user.id;

    const [rows] = await db.execute(
      "SELECT * FROM events WHERE posted_by = ? ORDER BY created_at DESC",
      [facultyId],
    );

    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
// --- 3. DELETE EVENT ---
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params; // This should be the event_id
    const facultyId = req.user?.id;

    const [result] = await db.execute(
      "DELETE FROM events WHERE event_id = ? AND posted_by = ?",
      [id, facultyId],
    );

    if (result.affectedRows === 0) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized or Event not found.",
      });
    }

    res
      .status(200)
      .json({ success: true, message: "Event removed successfully." });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
export const scheduleMeeting = async (req, res) => {
  try {
    // Ensure FacultyModel.js uses 'export default' or 'export const addMeeting'
    await FacultyModel.addMeeting(req.body);
    res.json({ success: true, message: "Meeting Scheduled" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
