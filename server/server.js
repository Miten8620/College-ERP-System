import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// 1. Initialize environment variables
dotenv.config();

// 2. Fix __dirname for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// 3. Route Imports (All must have .js extensions)
import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import facultyRoutes from "./routes/facultyRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import eventRoutes from "./routes/eventsRoutes.js";

const app = express();

// 4. CORS Configuration
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    credentials: true,
  }),
);
// // 👇 REPLACE THE OLD TRACKER WITH THIS SAFE VERSION 👇
// app.use((req, res, next) => {
//   console.log(`➡️ [INCOMING REQUEST] ${req.method} ${req.url}`);

//   // ✅ Added a safety check: "req.body &&" ensures we only check the keys if a body actually exists!
//   if (req.body && Object.keys(req.body).length > 0) {
//     console.log(`📦 [PAYLOAD]`, req.body);
//   }
//   next();
// });

// 5. Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 6. Routing Prefix
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/events", eventRoutes);

// 7. 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// 8. Global Error Handler (Fixed parameters to avoid hangs)
app.use((err, req, res, next) => {
  console.error("SERVER ERROR STACK:", err.stack);
  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: err.message,
  });
});

// 9. Port Logic
const PORT = process.env.PORT === "3000" ? 5000 : process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});
