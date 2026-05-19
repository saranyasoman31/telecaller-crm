const express = require("express");
const router = express.Router();

const multer = require("multer");
const XLSX = require("xlsx");

const db = require("../config/db");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post(
  "/excel-upload",
  upload.single("file"),
  async (req, res) => {

    try {

      if (!req.file) {

        return res.json({
          success: false,
          message: "No file uploaded"
        });

      }

      // READ EXCEL
      const workbook = XLSX.readFile(req.file.path);

      const sheetName = workbook.SheetNames[0];

      const sheetData = XLSX.utils.sheet_to_json(
        workbook.Sheets[sheetName]
      );

      console.log(sheetData);

      if (sheetData.length === 0) {

        return res.json({
          success: false,
          message: "Excel is empty"
        });

      }

      for (const row of sheetData) {

        // EXACT EXCEL COLUMN NAMES
        const college_name =
          row.lead_head || "";

        const student_name =
          row.lead || "";

        const phone =
          row.phone || "";

        const email =
          row.email || "";

        console.log({
          college_name,
          student_name,
          phone,
          email
        });

        // SKIP EMPTY
        if (
          !college_name ||
          !student_name
        ) {
          continue;
        }

        // =========================
        // CHECK COLLEGE
        // =========================

        const collegeResult = await db.query(
          `
          SELECT id
          FROM colleges
          WHERE college_name=$1
          `,
          [college_name]
        );

        let college_id;

        // EXISTING COLLEGE
        if (collegeResult.rows.length > 0) {

          college_id =
            collegeResult.rows[0].id;

        }

        // NEW COLLEGE
        else {

          const insertCollege =
            await db.query(
              `
              INSERT INTO colleges
              (college_name)
              VALUES ($1)
              RETURNING id
              `,
              [college_name]
            );

          college_id =
            insertCollege.rows[0].id;

        }

        // =========================
        // INSERT STUDENT
        // =========================

        await db.query(
          `
          INSERT INTO students
          (
            college_id,
            student_name,
            phone,
            email
          )
          VALUES ($1,$2,$3,$4)
          `,
          [
            college_id,
            student_name,
            phone,
            email
          ]
        );

      }

      return res.json({
        success: true,
        message: "Excel uploaded successfully"
      });

    } catch (err) {

      console.log("UPLOAD ERROR:", err);

      return res.status(500).json({
        success: false,
        message: err.message
      });

    }

  }
);

//GET Colleges
router.get("/colleges", async (req, res) => {

  const sql = `
    SELECT 
      c.id,
      c.college_name,
      COUNT(s.id) AS student_count
    FROM colleges c
    LEFT JOIN students s
      ON s.college_id = c.id
    GROUP BY c.id
    ORDER BY c.id DESC
  `;

  db.query(sql, (err, result) => {

    if (err) {
      return res.json({
        success: false
      });
    }

    res.json({
      success: true,
      data: result.rows || result
    });

  });

});

//GET Students
router.get("/students/:collegeId", (req, res) => {

  const sql = `
    SELECT *
    FROM students
    WHERE college_id = $1
    ORDER BY id DESC
  `;

  db.query(
    sql,
    [req.params.collegeId],
    (err, result) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          success: false
        });
      }

      res.json({
        success: true,
        data: result.rows
      });

    }
  );

});

//DELETE College + Students
router.delete("/college/:id", (req, res) => {

  const collegeId = req.params.id;

  // DELETE STUDENTS FIRST
  db.query(
    "DELETE FROM students WHERE college_id=$1",
    [collegeId],
    (err) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          success: false,
          message: "Failed to delete students"
        });
      }

      // DELETE COLLEGE
      db.query(
        "DELETE FROM colleges WHERE id=$1",
        [collegeId],
        (err2) => {

          if (err2) {

            console.log(err2);

            return res.status(500).json({
              success: false,
              message: "Failed to delete college"
            });
          }

          res.json({
            success: true,
            message: "College deleted successfully"
          });

        }
      );

    }
  );

});

//DELETE Student
router.delete("/student/:id", (req, res) => {

  db.query(
    "DELETE FROM students WHERE id=$1",
    [req.params.id],
    (err, result) => {

      if (err) {

        console.log(err);

        return res.status(500).json({
          success: false,
          message: "Delete failed"
        });
      }

      res.json({
        success: true,
        message: "Student deleted successfully"
      });

    }
  );

});

module.exports = router;