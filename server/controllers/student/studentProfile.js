import db from "../../config/db.js";

// --- 1. Check Profile Status (Gatekeeper) ---
export async function getProfileStatus(req, res) {
  const { enrollment_no } = req.params;
  try {
    const [existingProfile] = await db.query(
      "SELECT * FROM student_profiles WHERE enrollment_no = ?",
      [enrollment_no],
    );

    if (existingProfile.length > 0) {
      return res.status(200).json({
        success: true,
        exists: true,
        data: existingProfile[0],
      });
    }

    const [masterData] = await db.query(
      "SELECT * FROM student_details WHERE enrollment_no = ?",
      [enrollment_no],
    );

    if (masterData.length > 0) {
      return res.status(200).json({
        success: true,
        exists: false,
        preFill: masterData[0],
      });
    }

    return res.status(404).json({
      success: false,
      message: "Enrollment not found in Master List.",
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
}

// --- 2. Initial Submission (For Faculty Audit) ---
// --- 2. Initial Submission (Fixed for 500 Error) ---
export async function submitProfile(req, res) {
  const {
    enrollment_no,
    full_name,
    gender,
    dob,
    blood_group,
    personal_email,
    phone,
    permanent_address,
    father_name,
    mother_name,
    parent_phone,
    department,
    semester,
    year,
    batch,
  } = req.body;

  try {
    // 🛡️ THE FIX: Ensure numeric/date fields are NULL if empty, not empty strings
    const sanitizedValues = [
      enrollment_no,
      full_name,
      gender || null,
      dob === "" ? null : dob,
      blood_group || null,
      personal_email || null,
      phone || null,
      permanent_address || null,
      father_name || null,
      mother_name || null,
      parent_phone || null,
      department || null,
      semester === "" ? null : semester,
      year === "" ? null : year,
      batch || null,
    ];

    const sql = `
      INSERT INTO student_profiles 
      (enrollment_no, full_name, gender, dob, blood_group, personal_email, phone, 
       permanent_address, father_name, mother_name, parent_phone, 
       department, semester, year, batch, profile_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')
      ON DUPLICATE KEY UPDATE 
      full_name=VALUES(full_name), 
      gender=VALUES(gender),
      dob=VALUES(dob),
      blood_group=VALUES(blood_group),
      personal_email=VALUES(personal_email), 
      phone=VALUES(phone), 
      permanent_address=VALUES(permanent_address),
      father_name=VALUES(father_name),
      mother_name=VALUES(mother_name),
      parent_phone=VALUES(parent_phone),
      semester=VALUES(semester),
      year=VALUES(year),
      batch=VALUES(batch),
      profile_status='Pending'`;

    await db.query(sql, sanitizedValues);

    // 🛡️ SYNC STATUS: Update the master student_details table to show they are waiting for audit
    await db.query(
      "UPDATE student_details SET profile_status = 'Pending' WHERE enrollment_no = ?",
      [enrollment_no],
    );

    res
      .status(200)
      .json({ success: true, message: "Identity submitted for Audit!" });
  } catch (err) {
    console.error("🔥 Submission Error:", err.sqlMessage || err.message);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      details: err.sqlMessage,
    });
  }
}

// --- 3. NEW: Get Profile Details (For View/Edit Page) ---

// --- Get Profile (The "Steady" Way) ---
// --- getStudentProfile (Fixed & Cleaned) ---
export const getStudentProfile = async (req, res) => {
  try {
    // 🛡️ Safety Check
    if (!req.params || !req.params.enrollment_no) {
      return res.status(400).json({ success: false, message: "ID missing" });
    }

    const { enrollment_no } = req.params; // 🛑 ONLY DEFINE THIS ONCE
    // console.log("✅ Syncing Profile for:", enrollment_no);

    const sql = `
      SELECT 
        sd.enrollment_no, 
        sd.email, 
        sd.department,
        COALESCE(sp.full_name, sd.full_name) AS full_name, 
        sp.phone, 
        sp.personal_email, 
        sp.permanent_address, 
        sp.batch, 
        sp.bio,
        sp.blood_group
      FROM student_details sd
      LEFT JOIN student_profiles sp ON sd.enrollment_no = sp.enrollment_no
      WHERE sd.enrollment_no = ?`;

    const [rows] = await db.query(sql, [enrollment_no]);

    // We send rows[0] if it exists, otherwise empty
    res
      .status(200)
      .json({ success: true, data: rows.length > 0 ? rows[0] : null });
  } catch (err) {
    console.error("🔥 DB Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};
// --- Update Profile (The "Steady" Way) ---
export const updateStudentProfile = async (req, res) => {
  const { enrollment_no } = req.params;
  const {
    full_name,
    phone,
    personal_email,
    permanent_address,
    blood_group,
    batch,
    bio,
  } = req.body;

  try {
    // This SQL 'Upserts' the data (Updates if exists, Inserts if new)
    const sql = `
      INSERT INTO student_profiles 
      (enrollment_no, full_name, phone, personal_email, permanent_address, blood_group, batch, bio)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE 
      full_name = VALUES(full_name), 
      phone = VALUES(phone), 
      personal_email = VALUES(personal_email), 
      permanent_address = VALUES(permanent_address),
      blood_group = VALUES(blood_group),
      batch = VALUES(batch),
      bio = VALUES(bio)`;

    await db.query(sql, [
      enrollment_no,
      full_name,
      phone,
      personal_email,
      permanent_address,
      blood_group,
      batch,
      bio,
    ]);
    res.status(200).json({ success: true, message: "Database Synced!" });
  } catch (err) {
    console.error("Update Error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};

// --- 5. Finalize Profile (Done Button) ---
export const finalizeProfile = async (req, res) => {
  const { enrollment_no } = req.body;
  try {
    const sql = `UPDATE student_profiles SET profile_status = 'Completed' WHERE enrollment_no = ?`;
    const [result] = await db.query(sql, [enrollment_no]);
    if (result.affectedRows > 0) {
      res.status(200).json({ success: true, message: "Profile finalized!" });
    } else {
      res.status(400).json({ success: false, message: "Update failed." });
    }
  } catch (err) {
    res
      .status(500)
      .json({ success: false, message: "Server Error", error: err.message });
  }
};
