const express = require("express");
const pool = require("../db");
const { verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// GET ADMIN DASHBOARD STATS (Admin only)
router.get("/stats", verifyAdmin, async (req, res) => {
  try {
    // Count total reports
    const totalReports = await pool.query("SELECT COUNT(*) FROM reports");

    // Count by status
    const criticalCount = await pool.query(
      "SELECT COUNT(*) FROM reports WHERE status = 'Critical'"
    );
    const warningCount = await pool.query(
      "SELECT COUNT(*) FROM reports WHERE status = 'Warning'"
    );
    const safeCount = await pool.query(
      "SELECT COUNT(*) FROM reports WHERE status = 'Safe'"
    );

    // Count total users
    const totalUsers = await pool.query("SELECT COUNT(*) FROM users");

    // Count users by role
    const usersByRole = await pool.query(
      "SELECT role, COUNT(*) as count FROM users GROUP BY role"
    );

    // Recent reports (last 7 days)
    const recentReports = await pool.query(
      "SELECT * FROM reports WHERE created_at > NOW() - INTERVAL '7 days' ORDER BY created_at DESC"
    );

    res.json({
      totalReports: parseInt(totalReports.rows[0].count),
      critical: parseInt(criticalCount.rows[0].count),
      warning: parseInt(warningCount.rows[0].count),
      safe: parseInt(safeCount.rows[0].count),
      totalUsers: parseInt(totalUsers.rows[0].count),
      usersByRole: usersByRole.rows,
      recentReports: recentReports.rows,
    });
  } catch (error) {
    console.log("Admin Stats Error:", error.message);
    res.status(500).json({ message: "Failed to get stats" });
  }
});

// GET ALL USERS (Admin only)
router.get("/users", verifyAdmin, async (req, res) => {
  try {
    const users = await pool.query(
      "SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(users.rows);
  } catch (error) {
    console.log("Get Users Error:", error.message);
    res.status(500).json({ message: "Failed to get users" });
  }
});

module.exports = router;
