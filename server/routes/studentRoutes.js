import express from "express";
const router = express.Router();
import multer from "multer";
import path from "path";
import fs from "fs"; // 👈 Added for checking/creating the achievements folder

// 1. Import the general controllers
import * as studentCtrl from "../controllers/studentController.js";

// 2. Import the SPECIFIC Dashboard controller
import { getDashboardSummary } from "../controllers/student/studentDashboardController.js";

// 3. Import the Profile specific controllers
import {
  getProfileStatus,
  submitProfile,
  finalizeProfile,
  updateStudentProfile,
  getStudentProfile,
} from "../controllers/student/studentProfile.js";

// 4. Import the Academic controllers
import {
  getAIPrediction,
  getAttendanceStats,
} from "../controllers/student/studentAcademicController.js";

// 5. Import the Student Leave controllers
import {
  applyLeave,
  getLeaves,
  deleteLeave,
  studentLeaveUpload,
} from "../controllers/student/studentLeaveController.js";

// 6. Import the Portfolio & Achievement controllers (👈 NEW)
import {
  getMyPortfolio,
  uploadAchievement,
  getMyAchievementHistory,
} from "../controllers/student/studentPortfolioController.js";

import { verifyToken } from "../middleware/auth.js";

// --- Multer Configuration for Assignments ---
const assignmentUpload = multer({ dest: "uploads/submissions/" });

// --- Multer Configuration for Payment Screenshots ---
const paymentStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/payments/"); // Ensure this folder exists in your project root
  },
  filename: (req, file, cb) => {
    cb(null, `PAYMENT-${Date.now()}-${file.originalname}`);
  },
});
const uploadPayment = multer({ storage: paymentStorage });

// --- Multer Configuration for Achievements (👈 NEW) ---
const achievementStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/achievements/";
    // Automatically creates the folder if it doesn't exist
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `ACHIEVE-${Date.now()}-${file.originalname.replace(/\s+/g, "_")}`);
  },
});
const uploadAchievementFile = multer({ storage: achievementStorage });

// ==========================================
//                 ROUTES
// ==========================================

// --- 1. Authentication & Identity ---
router.post("/login", studentCtrl.login);
router.get("/dashboard-summary/:enrollment_no", getDashboardSummary);

router.get("/profile-status/:enrollment_no", verifyToken, getProfileStatus);

router.post("/submit-profile", verifyToken, submitProfile);
router.post("/complete-profile", finalizeProfile);

// --- 2. Profile Details ---
router.get("/profile-details", verifyToken, studentCtrl.getProfileDetails);
router.get("/profile/:enrollment_no", verifyToken, getStudentProfile);
router.put("/update-profile/:enrollment_no", verifyToken, updateStudentProfile);

// --- 3. Academic & Attendance ---
router.get("/attendance-stats", verifyToken, studentCtrl.getAttendanceStats);
router.get("/attendance/:id", verifyToken, studentCtrl.getAttendance);
router.get("/timetable", verifyToken, studentCtrl.getStudentTimetable);
router.get("/materials", verifyToken, studentCtrl.getMaterials);

// --- 4. Assignments ---
router.get("/assignments/:enrollmentNo", studentCtrl.getStudentAssignments);
router.post(
  "/submit-assignment",
  verifyToken,
  assignmentUpload.single("submission_file"),
  studentCtrl.submitAssignment,
);

// --- 5. Finance & Fees ---
router.get("/fees/:id", verifyToken, studentCtrl.getFees);

// Added uploadPayment middleware to handle the screenshot
router.post(
  "/submit-payment-proof",
  verifyToken,
  uploadPayment.single("payment_proof"),
  studentCtrl.submitPaymentProof,
);

// --- 6. Results ---
router.get("/marksheet-data", verifyToken, studentCtrl.getMarksheetData);
router.get("/my-result/:enrollmentNo", studentCtrl.getMyResult);

// --- 7. Leave & Events ---
router.get("/leave-status/:id", verifyToken, getLeaves);

router.post(
  "/apply-leave",
  verifyToken,
  studentLeaveUpload.single("attachment"),
  applyLeave,
);

router.delete("/delete-leave/:id", deleteLeave);
router.get("/events", studentCtrl.getAllEvents);

// --- 8. AI Predictions ---
router.get("/predict-performance", verifyToken, getAIPrediction);

// --- 9. Portfolio & Achievements (👈 NEW) ---
// Private route for the student's personal portfolio
router.get("/my-portfolio/:enrollment_no", verifyToken, getMyPortfolio);

// Private route for uploading an achievement certificate
router.post(
  "/upload-achievement",
  verifyToken,
  uploadAchievementFile.single("proof_document"),
  uploadAchievement,
);

// Private route to track the status of uploaded achievements
router.get(
  "/achievement-history/:enrollment_no",
  verifyToken,
  getMyAchievementHistory,
);

// Public route for the entire college's Hall of Fame (Calling from general controller)
router.get("/hall-of-fame", verifyToken, studentCtrl.getHallOfFame);

export default router;
