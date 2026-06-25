import db from "../../config/db.js";

export const enterGrades = async (req, res) => {
  // 1. EXTRACT NEW FIELDS: subject_name, subject_id, and semester
  const {
    enrollment_no,
    subject_name,
    subject_id,
    semester,
    mid_sem,
    viva,
    submission,
    end_sem,
  } = req.body;

  const facultyId = req.user.id;

  // 2. CALCULATE TOTAL (Assuming max marks 30+20+20+30 = 100)
  const total =
    parseFloat(mid_sem || 0) +
    parseFloat(viva || 0) +
    parseFloat(submission || 0) +
    parseFloat(end_sem || 0);

  try {
    // 3. UPDATED QUERY: Including the new academic proof columns
    const query = `
      INSERT INTO grades (
        enrollment_no, subject_name, subject_id, semester, 
        mid_sem, viva, submission, end_sem, total_percentage, added_by
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) 
      ON DUPLICATE KEY UPDATE 
        subject_name = VALUES(subject_name),
        semester = VALUES(semester),
        mid_sem = VALUES(mid_sem), 
        viva = VALUES(viva), 
        submission = VALUES(submission), 
        end_sem = VALUES(end_sem), 
        total_percentage = VALUES(total_percentage),
        added_by = VALUES(added_by)`;

    await db.execute(query, [
      enrollment_no,
      subject_name,
      subject_id,
      semester,
      mid_sem,
      viva,
      submission,
      end_sem,
      total,
      facultyId,
    ]);

    res
      .status(200)
      .json({ success: true, message: `Grades for ${subject_id} recorded!` });
  } catch (err) {
    console.error("Grade Entry Error:", err.message);
    res
      .status(500)
      .json({ success: false, message: "Server failed to record grades." });
  }
};

export const getStudentsList = async (req, res) => {
  try {
    // We select department and semester so the faculty can see which batch they are grading
    const [students] = await db.execute(
      "SELECT enrollment_no, full_name, department, semester FROM student_details ORDER BY enrollment_no ASC",
    );
    res.status(200).json({ success: true, data: students });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Database error: " + error.message });
  }
};
