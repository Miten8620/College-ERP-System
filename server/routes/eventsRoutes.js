import express from "express"; // 1. Swapped require for import
const router = express.Router();

// 2. Import controllers with the mandatory .js extension
import { getActiveEvents, addEvent } from "../controllers/eventController.js";

// Route to GET data
router.get("/get-active", getActiveEvents);

// Route to POST data
router.post("/add", addEvent);

// 3. Changed module.exports to export default
export default router;
