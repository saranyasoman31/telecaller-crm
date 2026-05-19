const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const pool = require("../config/db");

router.get("/lead-status-report", async (req, res) => {
  try {

    let sql = `
  SELECT 
    s.id,
    s.student_name,
    s.phone,
    s.conversion_status,
    c.college_name,
    s.created_at,

    COALESCE(
      json_agg(
        json_build_object(
          'followup_date', lf.followup_date,
          'followup_comment', lf.comment,
          'demo_date', lf.demo_date,
          'demo_comment', lf.demo_comment
        )
      ) FILTER (WHERE lf.id IS NOT NULL),
      '[]'
    ) AS followups

  FROM students s
  LEFT JOIN colleges c ON c.id = s.college_id
  LEFT JOIN lead_followups lf ON lf.student_id = s.id
  WHERE 1=1
`;

    const values = [];

    // =========================
    // DATE FILTER (created_at)
    // =========================
    if (req.query.from) {
      values.push(req.query.from);
      sql += ` AND DATE(s.created_at) >= $${values.length}`;
    }

    if (req.query.to) {
      values.push(req.query.to);
      sql += ` AND DATE(s.created_at) <= $${values.length}`;
    }

    // =========================
    // STATUS FILTER
    // =========================
    if (req.query.status === "Converted") {
      sql += ` AND s.conversion_status = 'Yes'`;
    }

    if (req.query.status === "Pending") {
      sql += `
        AND (s.conversion_status IS NULL OR s.conversion_status != 'Yes')
      `;
    }

    // =========================
    // DEMO FILTER
    // =========================
    if (req.query.status === "Demo") {
      sql += `
        AND EXISTS (
          SELECT 1 
          FROM lead_followups lf2
          WHERE lf2.student_id = s.id
          AND lf2.demo_needed = 'Yes'
        )
      `;
    }

    // =========================
    // GROUP
    // =========================
    sql += `
      GROUP BY 
        s.id, c.college_name
      ORDER BY s.id DESC
    `;

    const result = await db.query(sql, values);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.log(err);
    res.json({
      success: false,
      message: err.message
    });
  }
});


router.get("/user-call-report", async (req, res) => {
  try {

    let { from, to } = req.query;

    const today = new Date().toISOString().split("T")[0];

    if (!from) from = today;
    if (!to) to = today;

    const sql = `
      SELECT 
        u.id AS user_id,
        u.name AS user_name,

        COUNT(DISTINCT s.id) AS total_leads,

        COUNT(lf.id) AS total_calls,

        COUNT(CASE WHEN lf.demo_needed = 'Yes' THEN 1 END) AS demo_count,

        COUNT(CASE WHEN s.conversion_status = 'Yes' THEN 1 END) AS converted_count

      FROM users u

      left join user_colleges c on u.id=c.user_id
      LEFT JOIN students s
        ON c.college_id = s.college_id

      LEFT JOIN lead_followups lf 
        ON lf.student_id = s.id
        AND DATE(lf.followup_date) BETWEEN $1 AND $2

      WHERE 1=1

      GROUP BY u.id, u.name
      ORDER BY total_calls DESC
    `;

    const result = await pool.query(sql, [from, to]);

    res.json({
      success: true,
      data: result.rows,
      from,
      to
    });

  } catch (err) {
    console.log(err);
    res.json({ success: false, message: err.message });
  }
});

router.get("/followup-pending-report", async (req, res) => {

  try {

    const { user_id, role } = req.query;

    let sql = `
      SELECT 
        s.id AS student_id,
        s.student_name,
        s.phone,
        c.college_name AS lead_head,
        s.created_at,
        u.name AS user_name,

        MAX(lf.followup_date) AS last_followup_date,

        MIN(
          CASE
            WHEN lf.followup_date >= CURRENT_DATE
            THEN lf.followup_date
          END
        ) AS upcoming_followup

      FROM students s

      LEFT JOIN colleges c
        ON c.id = s.college_id

      LEFT JOIN user_colleges uc
        ON uc.college_id = s.college_id

      LEFT JOIN users u
        ON u.id = uc.user_id

      LEFT JOIN lead_followups lf
        ON lf.student_id = s.id

      WHERE 1=1
    `;

    const values = [];

    // USER LOGIN
    if (
      role &&
      role.toLowerCase() !== "admin"
    ) {

      values.push(user_id);

      sql += `
        AND uc.user_id = $${values.length}
      `;

    }

    sql += `
      GROUP BY
        s.id,
        s.student_name,
        s.phone,
        c.college_name,
        s.created_at,
        u.name

      ORDER BY
        upcoming_followup ASC NULLS LAST,
        s.created_at DESC
    `;

    const result = await db.query(
      sql,
      values
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false,
      message: err.message
    });

  }

});

router.get("/user-call-history/:userId", async (req, res) => {
  try {

    const { userId } = req.params;
    let { from, to } = req.query;

    const today = new Date().toISOString().split("T")[0];

    if (!from) from = today;
    if (!to) to = today;
if (req.query.college_id) {

  values.push(req.query.college_id);

  sql += `
    AND s.college_id = $${values.length}
  `;

}
    const sql = `
      SELECT
        s.id,
        s.student_name,
        s.phone,
        s.created_at,

        s.demo_needed,
        s.demo_comment,
        s.demo_date,

        s.conversion_status,
        s.conversion_comment,
        s.conversion_date,c.college_name,

        COALESCE(
          json_agg(
            json_build_object(
              'followup_date', lf.followup_date,
              'comment', lf.comment
            )
            ORDER BY lf.followup_date DESC
          ) FILTER (WHERE lf.id IS NOT NULL),
          '[]'
        ) AS followups

      FROM students s
      left join colleges c on s.college_id=c.id
      LEFT JOIN user_colleges uc 
        ON s.college_id = uc.college_id

      LEFT JOIN lead_followups lf 
        ON lf.student_id = s.id

      WHERE uc.user_id = $1
        AND DATE(s.created_at) BETWEEN $2 AND $3

      GROUP BY s.id,c.college_name
      ORDER BY s.created_at DESC
    `;

    const result = await pool.query(sql, [userId, from, to]);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {
    console.log(err);
    res.json({ success: false, message: err.message });
  }
});
router.get("/user-colleges/:userId", async (req, res) => {

  try {

    const sql = `
      SELECT
        c.id,
        c.college_name
      FROM user_colleges uc

      INNER JOIN colleges c
        ON c.id = uc.college_id

      WHERE uc.user_id = $1

      ORDER BY c.college_name ASC
    `;

    const result = await db.query(
      sql,
      [req.params.userId]
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false,
      message: err.message
    });

  }

});
module.exports = router;