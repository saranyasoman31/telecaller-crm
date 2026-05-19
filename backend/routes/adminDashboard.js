const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// ==========================================
// ADMIN DASHBOARD
// ==========================================

router.get("/admin-dashboard", async (req, res) => {

  try {

    // ==========================================
    // KPI COUNTS
    // ==========================================

    // ACTIVE USERS
    const activeUsers = await pool.query(
      `
      SELECT COUNT(*)
      FROM users
      WHERE status='Active'
      `
    );

    // TOTAL LEADS
    const totalLeads = await pool.query(
      `
      SELECT COUNT(*)
      FROM students
      `
    );

    // UPCOMING FOLLOWUPS
    const upcomingFollowups = await pool.query(
      `
      SELECT COUNT(*)
      FROM lead_followups
      WHERE followup_date >= CURRENT_DATE
      `
    );

    // CONVERSIONS
    const conversions = await pool.query(
      `
      SELECT COUNT(*)
      FROM students
      WHERE conversion_status='Yes'
      `
    );

    // ==========================================
    // CONVERSION RATE
    // ==========================================

    const totalLeadCount =
      parseInt(totalLeads.rows[0].count);

    const convertedCount =
      parseInt(conversions.rows[0].count);

    const conversionRate =
      totalLeadCount > 0
        ? Math.round(
            (convertedCount / totalLeadCount) * 100
          )
        : 0;

    // ==========================================
    // USER WISE LEAD ANALYSIS
    // ==========================================

    const userAnalysis = await pool.query(
      `
      SELECT
        u.name as username,

        COUNT(DISTINCT s.id) AS total_leads,

        COUNT(DISTINCT lf.id) AS followups,

        COUNT(
          DISTINCT CASE
            WHEN s.conversion_status='Yes'
            THEN s.id
          END
        ) AS conversions

      FROM users u
      left join user_colleges c on u.id=c.user_id
      LEFT JOIN students s
        ON c.college_id = s.college_id

      LEFT JOIN lead_followups lf
        ON lf.student_id = s.id

      GROUP BY u.id, u.name

      ORDER BY total_leads DESC
      `
    );

    // PERFORMANCE %
    const userAnalysisData =
      userAnalysis.rows.map((item) => {

        const total =
          parseInt(item.total_leads);

        const converted =
          parseInt(item.conversions);

        return {

          username: item.username,

          total_leads: total,

          followups: parseInt(item.followups),

          conversions: converted,

          performance:
            total > 0
              ? Math.round(
                  (converted / total) * 100
                )
              : 0
        };

      });

    // ==========================================
    // WEEKLY CALL PERFORMANCE
    // ==========================================

    const weeklyCalls = await pool.query(
      `
      SELECT

        TO_CHAR(call_date, 'Dy') AS day,

        COUNT(*) AS total

      FROM lead_followups

      WHERE call_date >= CURRENT_DATE - INTERVAL '6 days'

      GROUP BY
        day,
        EXTRACT(DOW FROM call_date)

      ORDER BY
        EXTRACT(DOW FROM call_date)
      `
    );

    // ==========================================
    // MONTHLY LEAD GROWTH
    // ==========================================

    const monthlyGrowth = await pool.query(
      `
      SELECT

        TO_CHAR(created_at, 'Mon') AS month,

        COUNT(*) AS total

      FROM students

      WHERE created_at >=
      CURRENT_DATE - INTERVAL '6 months'

      GROUP BY
        month,
        DATE_TRUNC('month', created_at)

      ORDER BY
        DATE_TRUNC('month', created_at)
      `
    );

    // ==========================================
    // RECENT FOLLOWUPS
    // ==========================================

    const recentFollowups = await pool.query(
      `
      SELECT

        s.student_name,
        s.phone,

        u.name as username,

        lf.followup_date

      FROM lead_followups lf

      JOIN students s
        ON s.id = lf.student_id
left join user_colleges c on s.college_id=c.college_id
      LEFT JOIN users u
        ON u.id = c.user_id

      WHERE lf.followup_date >= CURRENT_DATE

      ORDER BY lf.followup_date ASC

      LIMIT 10
      `
    );

    // ==========================================
    // FINAL RESPONSE
    // ==========================================

    return res.json({

      success: true,

      data: {

        active_users:
          parseInt(activeUsers.rows[0].count),

        total_leads:
          totalLeadCount,

        upcoming_followups:
          parseInt(
            upcomingFollowups.rows[0].count
          ),

        conversion_rate:
          conversionRate,

        weekly_calls:
          weeklyCalls.rows,

        monthly_growth:
          monthlyGrowth.rows,

        user_analysis:
          userAnalysisData,

        recent_followups:
          recentFollowups.rows
      }

    });

  } catch (err) {

    console.log(
      "ADMIN DASHBOARD ERROR:",
      err.message
    );

    return res.json({

      success: false,

      message: err.message

    });

  }

});

module.exports = router;