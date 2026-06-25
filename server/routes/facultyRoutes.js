import express from "express";
const router = express.Router();

import * as facultyController from "../controllers/facultyController.js";
import * as directLeaveController from "../controllers/faculty/facultyLeaveController.js";
import * as performanceController from "../controllers/faculty/facultyPerformanceController.js";
import { verifyFaculty } from "../middleware/auth.js";
import upload from "../middleware/upload.js"; // Standard upload for assignments/materials

// --- 1. Profile & Audit ---
router.get(
  "/profile-details",
  verifyFaculty,
  facultyController.getFacultyProfile,
);
router.put(
  "/update-profile",
  verifyFaculty,
  facultyController.updateFacultyProfile,
);
router.get(
  "/pending-profiles",
  verifyFaculty,
  facultyController.getPendingProfiles,
);
router.post("/audit-profile", verifyFaculty, facultyController.auditProfile);

// --- 2. Attendance ---
router.get(
  "/students/:dept",
  verifyFaculty,
  facultyController.getStudentsByDept,
);
router.post("/attendance", verifyFaculty, facultyController.markAttendance);

// --- 3. Assignments & Materials (Using standard upload) ---
router.post(
  "/post-assignment",
  verifyFaculty,
  upload.single("file"),
  facultyController.postAssignment,
);
router.get(
  "/my-assignments",
  verifyFaculty,
  facultyController.getMyAssignments,
);
router.get(
  "/assignment-submissions/:id",
  verifyFaculty,
  facultyController.getAssignmentSubmissions,
);
router.post(
  "/grade-submission",
  verifyFaculty,
  facultyController.gradeSubmission,
);
router.post(
  "/upload-material",
  verifyFaculty,
  upload.single("material_file"),
  facultyController.uploadMaterial,
);
router.get("/my-materials", verifyFaculty, facultyController.getMyMaterials);
router.delete("/material/:id", verifyFaculty, facultyController.deleteMaterial);

// --- 4. Grades ---
router.get("/students-list", verifyFaculty, facultyController.getStudentsList);
router.post("/enter-grades", verifyFaculty, facultyController.enterGrades);

// --- 5. Reviewing Student Leaves (Faculty Side) ---
router.get(
  "/leave-applications/:id",
  verifyFaculty,
  directLeaveController.getLeaveApplications,
);
router.put(
  "/review-leave/:id",
  verifyFaculty,
  directLeaveController.reviewLeave,
);

// --- 6. Events & Timetable ---
router.post("/events", verifyFaculty, facultyController.postEvent);
router.get("/my-events", verifyFaculty, facultyController.getMyEvents);
router.delete("/events/:id", verifyFaculty, facultyController.deleteEvent);
router.post("/meeting", verifyFaculty, facultyController.scheduleMeeting);
router.post(
  "/timetable/generate",
  verifyFaculty,
  facultyController.generateTimetable,
);
router.get(
  "/my-schedule",
  verifyFaculty,
  facultyController.getFacultyPersonalSchedule,
);

// --- 7. Faculty's Own Leave (Sending to Admin) ---
// 👉 Using leaveUpload from the controller for specific folder logic
router.post(
  "/apply-leave",
  verifyFaculty,
  directLeaveController.leaveUpload.single("attachment"),
  directLeaveController.applyFacultyLeave,
);
router.get(
  "/leave-status/:id",
  verifyFaculty,
  directLeaveController.getFacultyLeaves,
);
router.delete(
  "/delete-leave/:id",
  verifyFaculty,
  directLeaveController.deleteFacultyLeave,
);

// --- Performance & Achievements ---
router.get(
  "/pending-achievements/:id",
  verifyFaculty,
  performanceController.getPendingAchievements,
);
router.put(
  "/verify-achievement/:id",
  verifyFaculty,
  performanceController.verifyAchievement,
);
router.post("/upload-marks", verifyFaculty, performanceController.uploadMarks);

export default router;
