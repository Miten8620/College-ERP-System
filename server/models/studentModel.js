import db from "../config/db.js";

const StudentModel = {
  getProfile: (enrollmentNo) =>
    db.execute("SELECT * FROM student_details WHERE enrollment_no = ?", [
      enrollmentNo,
    ]),

  getAttendance: (enrollmentNo) =>
    db.execute("SELECT * FROM attendance WHERE enrollment_no = ?", [
      enrollmentNo,
    ]),

  getFees: (enrollmentNo) =>
    db.execute("SELECT * FROM fees WHERE enrollment_no = ?", [enrollmentNo]),

  getMarks: (enrollmentNo) =>
    db.execute("SELECT * FROM marksheet WHERE enrollment_no = ?", [
      enrollmentNo,
    ]),

  getAssignments: (enrollmentNo) =>
    db.execute(
      `SELECT a.* FROM assignments a
        JOIN student_details s ON a.department = s.department
        WHERE s.enrollment_no = ?
        ORDER BY a.deadline ASC`,
      [enrollmentNo],
    ),

  getLeaves: (enrollmentNo) =>
    db.execute(
      "SELECT * FROM leaves WHERE enrollment_no = ? ORDER BY created_at DESC",
      [enrollmentNo],
    ),

  getTimetable: (dept) =>
    db.execute(
      `SELECT * FROM timetable 
            WHERE department = ? 
            ORDER BY 
                CASE 
                    WHEN day = 'Monday' THEN 1 
                    WHEN day = 'Tuesday' THEN 2 
                    WHEN day = 'Wednesday' THEN 3 
                    WHEN day = 'Thursday' THEN 4 
                    WHEN day = 'Friday' THEN 5 
                END, 
                time_slot ASC`,
      [dept],
    ),

  getMaterials: () => db.execute("SELECT * FROM materials ORDER BY id DESC"),
};

export default StudentModel;
