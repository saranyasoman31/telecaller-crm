const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const multer = require("multer");


// UPLOAD SETUP
const storage = multer.diskStorage({

  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {

    cb(
      null,
      Date.now() + "-" + file.originalname
    );

  }

});

const upload = multer({
  storage
});


// =========================================
// LOAD STUDENT PROFILE
// =========================================

router.get("/user-leads/:id", async (req, res) => {

  try {

    const userResult = await pool.query(
      `
      SELECT college_id
      FROM user_colleges
      WHERE user_id = $1
      `,
      [req.params.id]
    );

    if (userResult.rows.length === 0) {

      return res.json({
        success: false,
        data: [],
        message: "User not found"
      });

    }

    const college_id = userResult.rows[0].college_id;

    const result = await pool.query(
      `
      SELECT
        s.id,
        s.student_name,
        s.phone,
        s.email,
        c.college_name
      FROM students s

      LEFT JOIN colleges c
        ON c.id = s.college_id

      WHERE s.college_id = $1

      ORDER BY s.id DESC
      `,
      [college_id]
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {

    console.log("DB ERROR:", err.message);

    res.json({
      success: false,
      data: [],
      message: err.message
    });

  }

});


// =========================================
// UPDATE PERSONAL INFO
// =========================================

router.put(
  "/student-profile/:id",
  upload.single("photo"),
  async (req, res) => {

    try {

      const {
        student_name,
        phone,
        whatsapp,
        email,
        address,
        lead_through,
        qualification,
        occupation
      } = req.body;

      // ✅ helper: convert empty string → null
      const toIntOrNull = (val) => {
        if (val === "" || val === undefined || val === null) return null;
        const num = parseInt(val);
        return isNaN(num) ? null : num;
      };

      const leadThroughId = toIntOrNull(lead_through);

      let photoName = null;

      if (req.file) {
        photoName = req.file.filename;
      }

      // =========================
      // WITHOUT PHOTO
      // =========================
      if (!req.file) {

        await pool.query(
          `
          UPDATE students
          SET
            student_name = $1,
            phone = $2,
            whatsapp = $3,
            email = $4,
            address = $5,
            lead_through_id = $6,
            qualification = $7,
            occupation = $8
          WHERE id = $9
          `,
          [
            student_name,
            phone,
            whatsapp,
            email,
            address,
            leadThroughId,
            qualification,
            occupation,
            req.params.id
          ]
        );

      }

      // =========================
      // WITH PHOTO
      // =========================
      else {

        await pool.query(
          `
          UPDATE students
          SET
            student_name = $1,
            phone = $2,
            whatsapp = $3,
            email = $4,
            address = $5,
            lead_through_id = $6,
            qualification = $7,
            occupation = $8,
            photo = $9
          WHERE id = $10
          `,
          [
            student_name,
            phone,
            whatsapp,
            email,
            address,
            leadThroughId,
            qualification,
            occupation,
            photoName,
            req.params.id
          ]
        );

      }

      return res.json({
        success: true,
        message: "Personal info updated"
      });

    } catch (err) {

      console.log("UPDATE ERROR:", err.message);

      return res.json({
        success: false,
        message: err.message
      });

    }

  }
);
// =========================================
// SAVE FOLLOWUPS
// =========================================

router.post(
  "/student-followups/:id",
  async (req, res) => {

    try {

      const { followups } = req.body;

      // DELETE OLD
      await pool.query(
        `
        DELETE FROM lead_followups
        WHERE student_id=$1
        `,
        [req.params.id]
      );

      // INSERT NEW
      for (const item of followups) {

        await pool.query(
          `
          INSERT INTO lead_followups
          (
            student_id,
            call_date,
            followup_date,
            comment,
            demo_needed,
            demo_date,
            center_id,
            demo_comment
          )
          VALUES
          ($1,$2,$3,$4,$5,$6,$7,$8)
          `,
          [
            req.params.id,
            item.call_date,
            item.followup_date,
            item.comment,
            item.demo_needed,
            item.demo_date || null,
            item.center_id || null,
            item.demo_comment
          ]
        );

      }

      res.json({
        success: true,
        message: "Followups saved"
      });

    } catch (err) {

      console.log(err);

      res.json({
        success: false,
        message: "Save failed"
      });

    }

  }
);

router.post("/student-demo/:id", async (req, res) => {

  try {

    const {
      demo_needed,
      demo_date,
      center_id,
      demo_comment
    } = req.body;

    await pool.query(
      `
      UPDATE students
      SET
        demo_needed = $1,
        demo_date = $2,
        center_id = $3,
        demo_comment = $4
      WHERE id = $5
      `,
      [
        demo_needed,
        demo_date || null,
        center_id || null,
        demo_comment,
        req.params.id
      ]
    );

    res.json({
      success: true,
      message: "Demo updated successfully"
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false,
      message: err.message
    });

  }

});
// =========================================
// SAVE CONVERSION
// =========================================

router.post(
  "/student-conversion/:id",
  async (req, res) => {

    try {

      const {
        conversion_status,
        conversion_date,
        conversion_comment
      } = req.body;

      await pool.query(
        `
        UPDATE students
        SET
          conversion_status=$1,
          conversion_date=$2,
          conversion_comment=$3
        WHERE id=$4
        `,
        [
          conversion_status,
          conversion_date,
          conversion_comment,
          req.params.id
        ]
      );

      res.json({
        success: true,
        message: "Conversion updated"
      });

    } catch (err) {

      console.log(err);

      res.json({
        success: false,
        message: "Update failed"
      });

    }

  }
);


// =========================================
// CENTERS
// =========================================

router.get("/centers", async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT *
      FROM centers
      ORDER BY center_name
      `
    );

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false
    });

  }

});

router.get("/user-leads/:id", async (req, res) => {

  try {

    const result = await pool.query(
      `
      SELECT 
        s.id,
        s.student_name,
        s.phone,
        s.email,
        c.college_name
      FROM students s
      LEFT JOIN colleges c 
        ON c.id = s.college_id

      WHERE s.college_id = (
        SELECT college_id
        FROM user_colleges
        WHERE user_id = $1
      )

      ORDER BY s.id DESC
      `,
      [req.params.id]
    );

    console.log("DB RESULT:", result.rows);

    res.json({
      success: true,
      data: result.rows
    });

  } catch (err) {

    console.log("DB ERROR:", err.message);

    res.json({
      success: false,
      data: [],
      message: err.message
    });

  }

});



router.get("/student-profile/:id", async (req, res) => {

  try {

    const studentResult = await pool.query(
      `
      SELECT
        s.*,
        c.college_name
      FROM students s

      LEFT JOIN colleges c
        ON c.id = s.college_id

      WHERE s.id = $1
      `,
      [req.params.id]
    );

    const followupResult = await pool.query(
      `
      SELECT *
      FROM lead_followups
      WHERE student_id = $1
      ORDER BY id DESC
      `,
      [req.params.id]
    );

    res.json({
      success: true,
      student: studentResult.rows[0],
      followups: followupResult.rows
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false,
      student: {},
      followups: []
    });

  }

});
module.exports = router;