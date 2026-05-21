const express = require("express");
const pool = require("../db");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// We pass io from server.js so we can emit socket events
let io;
const setIO = (socketIO) => { io = socketIO; };

// CREATE REPORT (any logged-in user)
router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, description, location, status, lat, lng } = req.body;

    const newReport = await pool.query(
      `INSERT INTO reports (title, description, location, status, lat, lng, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, description, location, status || "Warning", lat, lng, req.user.id]
    );

    // Tell all connected users about this new report in real time
    if (io) io.emit("newReport", newReport.rows[0]);

    res.json(newReport.rows[0]);
  } catch (error) {
    console.log("Create Report Error:", error.message);
    res.status(500).json({ message: "Failed to create report" });
  }
});

// GET ALL REPORTS (public)
router.get("/", async (req, res) => {
  try {
    const allReports = await pool.query(
      "SELECT * FROM reports ORDER BY created_at DESC"
    );
    res.json(allReports.rows);
  } catch (error) {
    console.log("Get Reports Error:", error.message);
    res.status(500).json({ message: "Failed to get reports" });
  }
});

// UPDATE REPORT STATUS (Admin only)
router.put("/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updated = await pool.query(
      "UPDATE reports SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (io) io.emit("updateReport", updated.rows[0]);

    res.json(updated.rows[0]);
  } catch (error) {
    console.log("Update Report Error:", error.message);
    res.status(500).json({ message: "Failed to update report" });
  }
});

// DELETE REPORT (Admin only)
router.delete("/:id", verifyAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM reports WHERE id = $1", [id]);

    if (io) io.emit("deleteReport", id);

    res.json({ message: "Report deleted successfully" });
  } catch (error) {
    console.log("Delete Report Error:", error.message);
    res.status(500).json({ message: "Failed to delete report" });
  }
});

module.exports = { router, setIO };
