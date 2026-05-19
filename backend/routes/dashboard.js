const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// =============================
// USER DASHBOARD SUMMARY
// =============================
router.get("/user-dashboard/:userId", async (req, res) => {
  try {

    const { userId } = req.params;
    let { from, to } = req.query;

    // DEFAULT = TODAY
    if (!from || !to) {
      const today = new Date().toISOString().split("T")[0];
      from = today;
      to = today;
    }

    // GET USER COLLEGE
    const userResult = await pool.query(
      `SELECT college_id FROM user_colleges WHERE user_id=$1`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.json({
        success: false,
        message: "User not found"
      });
    }

    const college_id = userResult.rows[0].college_id;

    // =====================
    // KPIs
    // =====================

    const leads = await pool.query(
      `SELECT COUNT(*) FROM students WHERE college_id=$1`,
      [college_id]
    );

    const followups = await pool.query(
      `
      SELECT COUNT(*)
      FROM lead_followups lf
      JOIN students s ON s.id = lf.student_id
      WHERE s.college_id=$1
      AND lf.followup_date >=$2 
      `,
      [college_id, from]
    );

    const demo = await pool.query(
      `
      SELECT COUNT(*)
      FROM lead_followups lf
      JOIN students s ON s.id = lf.student_id
      WHERE s.college_id=$1
      AND lf.demo_needed='Yes'
      `,
      [college_id]
    );

    const conversion = await pool.query(
      `
      SELECT COUNT(*)
      FROM students
      WHERE college_id=$1
      AND conversion_status='Yes'
      `,
      [college_id]
    );

    // =====================
    // TODAY FOLLOWUPS LIST
    // =====================

    const todayFollowups = await pool.query(
  `
  SELECT 
    s.student_name,
    s.phone,
    lf.followup_date,
    lf.comment
  FROM lead_followups lf
  JOIN students s ON s.id = lf.student_id
  WHERE s.college_id=$1
  AND (lf.followup_date) = $2
  ORDER BY lf.id DESC
  `,
  [college_id, from]
);
    // =====================
    // RESPONSE
    // =====================

    return res.json({
      success: true,
      data: {
        total_leads: parseInt(leads.rows[0].count),
        total_followups: parseInt(followups.rows[0].count),
        demo_needed: parseInt(demo.rows[0].count),
        conversions: parseInt(conversion.rows[0].count),

        // ✅ FIXED
        today_followups: todayFollowups.rows,

        from,
        to
      }
    });

  } catch (err) {

    console.log("DASHBOARD ERROR:", err.message);

    return res.json({
      success: false,
      message: err.message
    });

  }
});

module.exports = router;