import db from "./config/db.js"; // Added .js extension
import bcrypt from "bcryptjs"; // Modern import

const seed = async () => {
  try {
    console.log("⏳ Starting database wipe and refill...");

    // Generate a REAL hash for password123
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash("password123", salt);

    console.log("✅ Generated valid hash:", hash);

    // 1. CLEAR OLD DATA
    // We turn off checks so we can truncate tables that have relationships
    await db.query("SET FOREIGN_KEY_CHECKS = 0");
    await db.query("TRUNCATE TABLE admin_users");
    await db.query("TRUNCATE TABLE faculty_details");
    await db.query("TRUNCATE TABLE student_details");
    await db.query("SET FOREIGN_KEY_CHECKS = 1");

    // 2. ADD 10 ADMINS
    for (let i = 1; i <= 10; i++) {
      await db.query(
        "INSERT INTO admin_users (id, full_name, email, password) VALUES (?, ?, ?, ?)",
        [
          `ADM${i.toString().padStart(3, "0")}`,
          `Admin User ${i}`,
          `admin${i}@spcet.ac.in`,
          hash,
        ],
      );
    }

    // 3. ADD 200 FACULTY
    for (let i = 1; i <= 200; i++) {
      await db.query(
        "INSERT INTO faculty_details (faculty_id, full_name, email, password, department) VALUES (?, ?, ?, ?, ?)",
        [
          `FAC${i.toString().padStart(3, "0")}`,
          `Faculty ${i}`,
          `faculty${i}@spcet.ac.in`,
          hash,
          "Computer Engineering",
        ],
      );
    }

    // 4. ADD 100 STUDENTS
    for (let i = 1; i <= 100; i++) {
      await db.query(
        "INSERT INTO student_details (enrollment_no, full_name, email, password, department, current_semester, status) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [
          `2026${i.toString().padStart(4, "0")}`,
          `Student ${i}`,
          `student${i}@spcet.ac.in`,
          hash,
          "Computer",
          6,
          "Active",
        ],
      );
    }

    console.log("✅ SUCCESS: 310 users added with VALID hashes!");
    process.exit(0);
  } catch (err) {
    console.error("❌ SEED ERROR:", err.message);
    process.exit(1);
  }
};

seed();
