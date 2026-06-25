import express from "express";
const router = express.Router();

// 1. Controller & Middleware Imports
import * as adminController from "../controllers/adminController.js";
import { verifyAdmin, verifyToken } from "../middleware/auth.js";

// --- Dashboard Stats ---
router.get("/stats", verifyAdmin, adminController.getAdminStats);

// --- User Management ---
router.get("/students", verifyAdmin, adminController.getAllStudents);
router.post("/add-student", verifyAdmin, adminController.addStudent);
router.delete(
  "/delete-student/:id",
  verifyAdmin,
  adminController.deleteStudent,
);

router.get("/faculty", verifyAdmin, adminController.getFaculty);
router.post("/add-faculty", verifyAdmin, adminController.addFaculty);
router.delete(
  "/delete-faculty/:id",
  verifyAdmin,
  adminController.deleteFaculty,
);
router.delete("/delete/:type/:id", verifyAdmin, adminController.deleteUser);

// --- Academic Management ---
router.get("/courses", adminController.getCourses);
router.post("/add-course", verifyAdmin, adminController.addCourse);
router.delete("/delete-course/:id", verifyAdmin, adminController.deleteCourse);

// --- Communication (Notices) ---
router.get("/notices", verifyToken, adminController.getNotices);
router.get("/notices/active", verifyToken, adminController.getActiveNotices);
router.post("/post-notice", verifyAdmin, adminController.postNotice);
router.delete("/delete-notice/:id", verifyAdmin, adminController.deleteNotice);

// --- Event Management ---
router.put(
  "/events/review/:id",
  verifyAdmin,
  adminController.reviewEventRequest,
);

// --- Budget & Finance ---
router.post("/finance/add", verifyAdmin, adminController.addFinanceRecord);
router.get("/finance/summary", verifyAdmin, adminController.getFinanceSummary);
router.get("/finance/history", verifyAdmin, adminController.getFinanceHistory);
router.delete(
  "/finance/delete/:id",
  verifyAdmin,
  adminController.deleteFinanceRecord,
);

// --- Fee Management ---
router.get("/fee-summary", verifyAdmin, adminController.getFeeSummary);
router.post("/update-fee-status", verifyToken, adminController.updateFeeStatus);

// --- 🛑 CORRECTED: LeaveApp Review ---
// Changed to perfectly match your exported controller names
router.get(
  "/faculty-leaves",
  verifyAdmin,
  adminController.getFacultyLeaveApplications,
);
router.put(
  "/review-faculty-leave/:id",
  verifyAdmin,
  adminController.reviewFacultyLeave,
);

export default router;
