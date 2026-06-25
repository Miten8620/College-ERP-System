import express from "express";
const router = express.Router();

// 1. IMPORT using ESM syntax (Notice the { } and the .js extension)
import {
  login,
  forgotPassword,
  resetPassword,
  deleteTestUsers,
} from "../controllers/authController.js";
import { repairDatabase } from "../controllers/authController.js";

router.get("/repair", repairDatabase);

// 2. Unified Login (For Faculty, Students, and Admins)
router.post("/login", login);

// 3. Forgot Password Request
router.post("/forgot-password", forgotPassword);

// 4. Reset Password
router.post("/reset-password", resetPassword);

// 5. Cleanup Test Users
router.delete("/delete-test-users", deleteTestUsers);

// 6. EXPORT using ESM syntax
export default router;
