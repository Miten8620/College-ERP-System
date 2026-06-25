import db from "./config/db.js";
import bcrypt from "bcryptjs";

const repairPasswords = async () => {
  try {
    console.log("🛠️ Starting Database Password Repair...");

    // 1. Generate a FRESH hash using your local library
    const salt = await bcrypt.genSalt(10);
    const validHash = await bcrypt.hash("Password123", salt);

    console.log(`Generated Hash: ${validHash}`);

    // 2. Update Admin Table
    const [adminRes] = await db.query(`UPDATE admin_details SET password = ?`, [
      validHash,
    ]);
    console.log(`✅ Admin table updated (${adminRes.affectedRows} rows).`);

    // 3. Update Faculty Table
    const [facultyRes] = await db.query(
      `UPDATE faculty_details SET password = ?`,
      [validHash],
    );
    console.log(`✅ Faculty table updated (${facultyRes.affectedRows} rows).`);

    // 4. Update Student Table
    const [studentRes] = await db.query(
      `UPDATE student_details SET password = ?`,
      [validHash],
    );
    console.log(`✅ Student table updated (${studentRes.affectedRows} rows).`);

    console.log("\n🚀 ALL PASSWORDS ARE NOW: Password123");
    console.log("You can now delete this file and try logging in.");
    process.exit(0);
  } catch (err) {
    console.error("❌ Repair Failed:", err.message);
    process.exit(1);
  }
};

repairPasswords();
