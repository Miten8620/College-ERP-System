import mysql from "mysql2/promise"; // Changed to 'import'
import "dotenv/config"; // Changed to modern dotenv import

const pool = mysql.createPool({
  host: process.env.host || "localhost",
  user: process.env.user || "root",
  password: process.env.password || "",
  database: process.env.database || "college_erp_system",
  port: process.env.dbPORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test the connection immediately on startup
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ SUCCESS: Database is connected and ready for values!");
    connection.release();
  } catch (err) {
    console.error("❌ DATABASE ERROR:", err.message);
  }
};

testConnection();

export default pool; // Changed to 'export default'
