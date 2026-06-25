import db from "../config/db.js";

const FacultyModel = {
  // --- 0. Profile Management ---
  getProfile: (id) =>
    db.execute(
      `SELECT full_name, faculty_id, email, department, profession, 
              experience, work_role, specialization, joining_date 
       FROM faculty_details WHERE faculty_id = ?`,
      [id],
    ),

  updateProfile: (id, data) =>
    db.execute(
      `UPDATE faculty_details 
       SET full_name = ?, email = ?, department = ?, profession = ?, 
           experience = ?, work_role = ?, specialization = ?
       WHERE faculty_id = ?`,
      [
        data.full_name,
        data.email,
        data.department,
        data.profession,
        data.experience,
        data.work_role,
        data.specialization,
        id,
      ],
    ),

  // --- 1. Attendance (UPDATED) ---

  // Fetch students for the marking list
  getStudentsByDept: (dept) =>
    db.execute(
      "SELECT enrollment_no, full_name FROM student_details WHERE department = ?",
      [dept],
    ),

  // Inside models/facultymodel.js

  saveAttendance: (values) => {
    // We are adding 'subject' to the list because it's in your schema
    const query = `
    INSERT INTO attendance (enrollment_no, subject_id, status, date, subject) 
    VALUES ? 
    ON DUPLICATE KEY UPDATE status = VALUES(status)`;

    // db.query is required for the 'array of arrays' (values) format
    return db.query(query, [values]);
  },
  // 2. Assignments
  addAssignment: (data) =>
    db.execute(
      "INSERT INTO assignments (title, description, department, deadline, created_by) VALUES (?, ?, ?, ?, ?)",
      [
        data.title,
        data.description,
        data.department,
        data.deadliane, // Keeping your original spelling
        data.faculty_id,
      ],
    ),

  // 3. Grades
  updateMarks: (data) =>
    db.execute(
      `INSERT INTO marksheet (enrollment_no, subject_name, mid_sem_marks, end_sem_marks, updated_by) 
       VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE mid_sem_marks = VALUES(mid_sem_marks)`,
      [data.enrollment_no, data.subject, data.mid, data.end, data.faculty_id],
    ),

  // 4. Leave Management
  updateLeave: (id, status) =>
    db.execute("UPDATE leaves SET status = ? WHERE id = ?", [status, id]),

  // 5. Meetings
  addMeeting: (data) =>
    db.execute(
      "INSERT INTO faculty_meetings (title, meeting_date, meeting_time, venue, created_by) VALUES (?, ?, ?, ?, ?)",
      [data.title, data.date, data.time, data.venue, data.faculty_id],
    ),

  // 6. Materials
  addMaterial: (data) =>
    db.execute(
      "INSERT INTO materials (title, subject, file_path, uploaded_by) VALUES (?, ?, ?, ?)",
      [data.title, data.subject, data.file_path, data.faculty_id],
    ),

  // 7. Events
  addEvent: (data) =>
    db.execute(
      "INSERT INTO college_events (title, event_date, description, posted_by) VALUES (?, ?, ?, ?)",
      [data.title, data.date, data.description, data.faculty_id],
    ),
};

export default FacultyModel;
