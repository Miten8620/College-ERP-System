import db from "../config/db.js";
import nodemailer from "nodemailer";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Helper to find which table a user belongs to
// --- 1. Robust User Lookup ---
const findUserByEmail = async (email) => {
  if (!email) return null;

  const tables = [
    { name: "admin_details", role: "admin", idField: "admin_id" },
    { name: "faculty_details", role: "faculty", idField: "faculty_id" },
    { name: "student_details", role: "student", idField: "enrollment_no" },
  ];

  const cleanEmail = email.trim().toLowerCase();

  for (const table of tables) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM ${table.name} WHERE LOWER(email) = ?`,
        [cleanEmail],
      );
      if (rows.length > 0) return { user: rows[0], ...table };
    } catch (err) {
      console.error(`Table lookup error (${table.name}):`, err.message);
      // Continue to next table if one fails
    }
  }
  return null;
};
// server/controllers/authController.js

const login = async (req, res) => {
  const { email, password } = req.body;
  console.log(`\n--- Login Attempt: ${email} ---`);

  try {
    // 1. Find User
    const result = await findUserByEmail(email);
    if (!result) {
      console.log(`❌ User NOT found in any table for email: ${email}`);
      return res
        .status(401)
        .json({ success: false, message: "User not found." });
    }

    let { user, role, idField, name: tableName } = result;

    // 2. 🛑 FIX: Handle NULL or Missing Passwords safely
    const inputPassword = (password || "").trim();
    const dbPassword = (user.password || "").trim();

    if (!dbPassword) {
      console.log(`⚠️ User found but has NO password set in DB: ${email}`);
      return res.status(401).json({
        success: false,
        message: "Account not fully set up. Please reset password.",
      });
    }

    // 3. Password Validation (Bcrypt + Plain-text Fallback)
    const isBcryptMatch = await bcrypt.compare(inputPassword, dbPassword);
    const isPlainMatch = inputPassword === dbPassword;

    // Auto-Repair: If plain text works, update to Bcrypt immediately
    if (isPlainMatch && !isBcryptMatch) {
      console.log("🛠️  Auto-Repairing Hash for:", email);
      const freshHash = await bcrypt.hash(inputPassword, 10);
      await db.query(`UPDATE ${tableName} SET password = ? WHERE email = ?`, [
        freshHash,
        email,
      ]);
    }

    if (!isBcryptMatch && !isPlainMatch) {
      console.log(`❌ Password mismatch for: ${email}`);
      return res
        .status(401)
        .json({ success: false, message: "Invalid credentials." });
    }

    // 4. 🛑 FIX: Safe Student Profile Status Fetch
    let profileStatus = "new";
    let facultyRemarks = "";

    if (role === "student") {
      try {
        // We use a try-catch here so that if 'student_profiles' table is missing, login doesn't crash
        const [profileData] = await db.query(
          `SELECT profile_status, faculty_remarks FROM student_profiles WHERE enrollment_no = ?`,
          [user.enrollment_no],
        );

        if (profileData && profileData.length > 0) {
          profileStatus = (
            profileData[0].profile_status || "pending"
          ).toLowerCase();
          facultyRemarks = profileData[0].faculty_remarks || "";
        }
      } catch (profileErr) {
        console.log(
          `ℹ️ Note: Could not fetch profile status (Table might not exist):`,
          profileErr.message,
        );
        // Default to "new" if table fetch fails
      }
    }

    // 5. Generate Token
    const token = jwt.sign(
      { id: user[idField], role: role.toLowerCase() },
      process.env.JWT_SECRET || "your_secret_key",
      { expiresIn: "1d" },
    );

    console.log(`🚀 SUCCESS: ${email} (${role}) | Status: ${profileStatus}`);

    res.status(200).json({
      success: true,
      token,
      user: {
        full_name: user.full_name || user.name || "User",
        role: role.toLowerCase(),
        email: user.email,
        enrollment_no: user.enrollment_no || null,
        profile_status: profileStatus,
        faculty_remarks: facultyRemarks,
      },
    });
  } catch (err) {
    console.error("🔥 Server Error during login:", err);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};
// Add this temporary function to server/controllers/authController.js
export const repairDatabase = async (req, res) => {
  try {
    const salt = await bcrypt.genSalt(10);
    const validHash = await bcrypt.hash("Password123", salt);

    await db.query(`UPDATE admin_details SET password = ?`, [validHash]);
    await db.query(`UPDATE faculty_details SET password = ?`, [validHash]);
    await db.query(`UPDATE student_details SET password = ?`, [validHash]);

    res
      .status(200)
      .json({ success: true, message: "All passwords reset to Password123" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const result = await findUserByEmail(email);
    if (!result)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });

    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000); // 1 Hour Expiry

    // Save token to the specific table found
    await db.query(
      `UPDATE ${result.name} SET reset_token = ?, reset_token_expires = ? WHERE email = ?`,
      [token, expires, email],
    );

    const transporter = nodemailer.createTransport({
      service: "gmail",
      secure: true,
      auth: {
        user: "parekhtirth143@gmail.com",
        pass: process.env.Email_Password, // Use your Gmail App Password
      },
    });

    const mailOptions = {
      from: '"College ERP Support" <parekhtirth143@gmail.com>',
      to: email,
      subject: "Password Reset Request",
      html: `
                <div style="font-family: Arial; padding: 20px; border: 1px solid #eee;">
                    <h2>Reset Your ${result.role.toUpperCase()} Password</h2>
                    <p>Click the button below to reset your password. This link expires in 1 hour.</p>
                    <a href="http://localhost:5173/reset-password/${token}" 
                       style="background: #4f63d2; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
                       Reset Password
                    </a>
                </div>`,
    };

    await transporter.sendMail(mailOptions);
    res
      .status(200)
      .json({ success: true, message: "Reset link sent to your email!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Error sending email" });
  }
};

const resetPassword = async (req, res) => {
  const { token, password } = req.body;
  try {
    const tables = ["admin_details", "faculty_details", "student_details"];
    let targetTable = null;

    for (const table of tables) {
      const [rows] = await db.query(
        `SELECT email FROM ${table} WHERE reset_token = ? AND reset_token_expires > NOW()`,
        [token],
      );
      if (rows.length > 0) {
        targetTable = table;
        break;
      }
    }

    if (!targetTable) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid or expired token" });
    }

    // --- THE FIX: Hash the password before saving ---
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await db.query(
      `UPDATE ${targetTable} SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE reset_token = ?`,
      [hashedPassword, token],
    );

    res
      .status(200)
      .json({ success: true, message: "Password updated successfully!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

const deleteTestUsers = async (req, res) => {
  try {
    await db.query(`SET SQL_SAFE_UPDATES = 0;`);
    const [result] = await db.query(
      `DELETE FROM student_details WHERE full_name LIKE 'New Student%'`,
    );
    await db.query(`SET SQL_SAFE_UPDATES = 1;`);
    res.status(200).json({
      success: true,
      message: `Deleted ${result.affectedRows} users.`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

export { login, forgotPassword, resetPassword, deleteTestUsers };
