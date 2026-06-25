import db from "../../config/db.js";

// --- 1. Assignments ---

export const postAssignment = async (req, res) => {
  try {
    const { title, description, deadline, subject_id } = req.body;
    const filePath = req.file ? req.file.path : null;

    // Fallback logic for facultyId
    const facultyId = req.user ? req.user.id : req.body.faculty_id;

    if (!facultyId) {
      return res.status(400).json({
        success: false,
        message: "Faculty ID is missing from request.",
      });
    }

    const query =
      "INSERT INTO assignments (title, description, deadline, subject_id, file_path, posted_by) VALUES (?, ?, ?, ?, ?, ?)";

    await db.execute(query, [
      title,
      description,
      deadline,
      subject_id,
      filePath,
      facultyId,
    ]);

    res.status(200).json({ success: true, message: "Assignment Added" });
  } catch (err) {
    console.error("CRITICAL DB ERROR:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

//2. Assignment
export const getMyAssignments = async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM assignments WHERE posted_by = ? ORDER BY created_at DESC",
      [req.user.id],
    );
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

//3.
export const getAssignmentSubmissions = async (req, res) => {
  try {
    const { id } = req.params;
    const query = `
      SELECT sub.*, sd.full_name 
      FROM assignment_submissions sub 
      JOIN student_details sd ON sub.enrollment_no = sd.enrollment_no 
      WHERE sub.assignment_id = ?`;

    const [rows] = await db.execute(query, [id]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const gradeSubmission = async (req, res) => {
  try {
    const { submission_id, marks, remarks } = req.body;
    const query = `UPDATE assignment_submissions SET marks = ?, remarks = ?, status = 'Graded' WHERE submission_id = ?`;

    const [result] = await db.execute(query, [
      marks,
      remarks || "",
      submission_id,
    ]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Submission not found in DB." });
    }

    res
      .status(200)
      .json({ success: true, message: "Marks updated successfully!" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 2. Study Materials ---

export const uploadMaterial = async (req, res) => {
  try {
    const { title, subject, description } = req.body;
    const filePath = req.file ? req.file.path : null;

    if (!filePath) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    const query =
      "INSERT INTO materials (title, file_path, subject, uploaded_by, description) VALUES (?, ?, ?, ?, ?)";

    await db.execute(query, [
      title,
      filePath,
      subject,
      req.user.id,
      description || "",
    ]);

    res
      .status(200)
      .json({ success: true, message: "Material published successfully!" });
  } catch (err) {
    res
      .status(500)
      .json({ success: false, error: "Database Error: " + err.message });
  }
};

export const getMyMaterials = async (req, res) => {
  try {
    const query =
      "SELECT * FROM materials WHERE uploaded_by = ? ORDER BY uploaded_at DESC";
    const [rows] = await db.execute(query, [req.user.id]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await db.execute(
      "DELETE FROM materials WHERE id = ? AND uploaded_by = ?",
      [id, req.user.id],
    );

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Material not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Material deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- 3. Timetable Management ---

export const generateTimetable = async (req, res) => {
  try {
    const { department, semester } = req.body;

    // Fetch the syllabus limits from the database
    const [syllabus] = await db.execute(
      "SELECT * FROM subjects_master WHERE department = ? AND semester = ?",
      [department, semester],
    );

    const lectureDays = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const labDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

    // ALL 6 SLOTS DEFINED HERE
    const timeSlots = [
      { start: "09:15:00", end: "10:10:00" }, // 0
      { start: "10:10:00", end: "11:05:00" }, // 1
      { start: "11:15:00", end: "12:10:00" }, // 2
      { start: "12:10:00", end: "13:05:00" }, // 3
      { start: "13:40:00", end: "14:35:00" }, // 4 (Afternoon)
      { start: "14:35:00", end: "15:30:00" }, // 5 (Afternoon)
    ];

    // Safe 2-hour blocks so a lab never crosses a recess!
    const validLabBlocks = [
      [0, 1], // Morning Block
      [2, 3], // Midday Block
      [4, 5], // Afternoon Block
    ];

    // Wipe the old timetable for this class to start fresh
    await db.execute(
      "DELETE FROM timetable WHERE department = ? AND semester = ?",
      [department, semester],
    );
    let assignedSlots = [];

    const labs = syllabus.filter((s) => s.type === "Lab");
    const lectures = syllabus.filter((s) => s.type === "Lecture");

    // --- 1. PRIORITY: FILL LABS RANDOMLY (MON-FRI) ---
    for (const day of labDays) {
      const availableLab = labs.find((l) => {
        const alreadyAssignedCount = assignedSlots.filter(
          (s) => s.subject === l.subject_name,
        ).length;
        return alreadyAssignedCount < l.credits * 2; // Labs take 2 slots
      });

      if (availableLab) {
        // Shuffle the blocks so the lab might land in the morning, midday, or afternoon
        const shuffledBlocks = [...validLabBlocks].sort(
          () => Math.random() - 0.5,
        );

        for (const block of shuffledBlocks) {
          const slotA = timeSlots[block[0]];
          const slotB = timeSlots[block[1]];

          // Ensure the slots are empty
          const isBusyA = assignedSlots.some(
            (s) => s.day === day && s.start === slotA.start,
          );
          const isBusyB = assignedSlots.some(
            (s) => s.day === day && s.start === slotB.start,
          );

          if (isBusyA || isBusyB) continue;

          // Check if the Faculty or Room is busy with another class
          const [clashFac] = await db.execute(
            `SELECT id FROM timetable WHERE faculty_name=? AND day=? AND (start_time=? OR start_time=?)`,
            [availableLab.faculty_name, day, slotA.start, slotB.start],
          );
          const [clashRm] = await db.execute(
            `SELECT id FROM timetable WHERE room_no=? AND day=? AND (start_time=? OR start_time=?)`,
            [availableLab.preferred_room, day, slotA.start, slotB.start],
          );

          if (clashFac.length === 0 && clashRm.length === 0) {
            const query = `INSERT INTO timetable (day, subject_name, faculty_name, designation, start_time, end_time, room_no, department, semester, credits) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            await db.execute(query, [
              day,
              availableLab.subject_name,
              availableLab.faculty_name,
              availableLab.designation,
              slotA.start,
              slotA.end,
              availableLab.preferred_room,
              department,
              semester,
              availableLab.credits,
            ]);
            await db.execute(query, [
              day,
              availableLab.subject_name,
              availableLab.faculty_name,
              availableLab.designation,
              slotB.start,
              slotB.end,
              availableLab.preferred_room,
              department,
              semester,
              availableLab.credits,
            ]);

            assignedSlots.push(
              { day, start: slotA.start, subject: availableLab.subject_name },
              { day, start: slotB.start, subject: availableLab.subject_name },
            );
            break; // Successfully placed the lab, move to the next day!
          }
        }
      }
    }

    // --- 2. SECONDARY: FILL LECTURES RANDOMLY (MON-SAT) ---
    for (const lect of lectures) {
      let count = 0;
      // Shuffle the days so classes spread out
      const shuffledLectDays = [...lectureDays].sort(() => Math.random() - 0.5);

      for (const day of shuffledLectDays) {
        if (count >= lect.credits) break;

        // 🛑 CRITICAL FIX: Shuffle all 6 slots (0 through 5)
        const randomSlots = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);

        for (const i of randomSlots) {
          if (count >= lect.credits) break;
          const slot = timeSlots[i];

          // Check for clashes
          const [fac] = await db.execute(
            `SELECT id FROM timetable WHERE faculty_name=? AND day=? AND start_time=?`,
            [lect.faculty_name, day, slot.start],
          );
          const [rm] = await db.execute(
            `SELECT id FROM timetable WHERE room_no=? AND day=? AND start_time=?`,
            [lect.preferred_room, day, slot.start],
          );
          const isBusy = assignedSlots.some(
            (s) => s.day === day && s.start === slot.start,
          );

          // Prevent the same lecture subject twice in one day
          const subjectAlreadyToday = assignedSlots.some(
            (s) => s.day === day && s.subject === lect.subject_name,
          );

          if (
            fac.length === 0 &&
            rm.length === 0 &&
            !isBusy &&
            !subjectAlreadyToday
          ) {
            const query = `INSERT INTO timetable (day, subject_name, faculty_name, designation, start_time, end_time, room_no, department, semester, credits) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

            await db.execute(query, [
              day,
              lect.subject_name,
              lect.faculty_name,
              lect.designation,
              slot.start,
              slot.end,
              lect.preferred_room,
              department,
              semester,
              lect.credits,
            ]);

            assignedSlots.push({
              day,
              start: slot.start,
              subject: lect.subject_name,
            });
            count++;
            break; // Placed one lecture for this day, move to next day
          }
        }
      }
    }

    res.status(200).json({
      success: true,
      message: "AI Master Engine: All slots dynamically synchronized.",
    });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "AI Engine Error: " + error.message });
  }
};

export const getFacultyPersonalSchedule = async (req, res) => {
  try {
    // Assuming 'full_name' is available in your JWT payload
    const facultyName = req.user.full_name;

    const query = `
      SELECT day, subject_name, department, semester, room_no,
             TIME_FORMAT(start_time, '%H:%i') as start_time 
      FROM timetable 
      WHERE faculty_name = ?
      ORDER BY FIELD(day, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'), start_time ASC`;

    const [rows] = await db.execute(query, [facultyName]);
    res.status(200).json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
