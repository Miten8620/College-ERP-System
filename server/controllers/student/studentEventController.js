import db from "../../config/db.js"; // 1. Swapped require for import + added .js

export const getAllEvents = async (req, res) => {
  try {
    // 👈 THE FIX: Changed 'f.id' to 'f.faculty_id' (or check your actual column name)
    const query = `
      SELECT 
        e.event_id, 
        e.title, 
        e.description, 
        e.event_date, 
        e.form_link, 
        IFNULL(f.full_name, 'Academic Office') as posted_by_name 
      FROM events e
      LEFT JOIN faculty_details f ON e.posted_by = f.faculty_id 
      ORDER BY e.event_date DESC`;

    const [rows] = await db.execute(query);

    console.log(`Successfully fetched ${rows.length} events for the student.`);

    res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    // This will help us see if it's still failing
    console.error("SQL Execution Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Database error: " + error.message,
    });
  }
};
