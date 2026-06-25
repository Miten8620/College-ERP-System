import db from "../../config/db.js";

import FacultyModel from "../../models/facultyModel.js";

// --- 1. Get Faculty Profile ---
export const getFacultyProfile = async (req, res) => {
  try {
    const authId = req.user.id;

    if (!authId) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized session" });
    }

    // Call the Model
    const [rows] = await FacultyModel.getProfile(authId);

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Faculty record not found" });
    }

    res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Faculty Profile Fetch Error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Server Error: " + error.message });
  }
};

// --- 2. Update Faculty Profile ---
export const updateFacultyProfile = async (req, res) => {
  try {
    const authId = req.user.id;
    const updateData = req.body; // Data from your EditFacultyProfile form

    if (!authId) {
      return res
        .status(401)
        .json({ success: false, message: "Unauthorized session" });
    }

    // Call the Model to run the UPDATE query
    await FacultyModel.updateProfile(authId, updateData);

    res.status(200).json({
      success: true,
      message: "Professional profile updated successfully!",
    });
  } catch (error) {
    console.error("Faculty Profile Update Error:", error.message);
    res
      .status(500)
      .json({ success: false, message: "Update Failed: " + error.message });
  }
};
