import multer from "multer";
import path from "path";
import fs from "fs";

// Dynamic directory creation logic
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/assignments/";

    // Check if directory exists, if not, create it
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    // Using path.extname is safer, but keeping your logic for consistency:
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // Optional: 5MB limit
});

export default upload; // MUST be export default
