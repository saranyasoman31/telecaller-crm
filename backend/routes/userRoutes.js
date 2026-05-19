const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");


// GET AVAILABLE COLLEGES
router.get("/available-colleges", async (req, res) => {

  try {

    const result = await db.query(`
      SELECT *
      FROM colleges
      WHERE id NOT IN (
        SELECT college_id FROM user_colleges
      )
      ORDER BY college_name
    `);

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


// SAVE USER
router.post("/users", async (req, res) => {

  const {
    name,
    username,
    password,
    status,
    colleges
  } = req.body;

  const role = "user";

  try {

    const hashedPassword = await bcrypt.hash(password, 10);

    const userResult = await db.query(
      `
      INSERT INTO users
      (
        name,
        email,
        password,
        status,
        role
      )
      VALUES ($1,$2,$3,$4,$5)
      RETURNING id
      `,
      [
        name,
        username,
        hashedPassword,
        status,
        role
      ]
    );

    const userId = userResult.rows[0].id;

    // SAVE COLLEGES
    for (const collegeId of colleges) {

      await db.query(
        `
        INSERT INTO user_colleges
        (
          user_id,
          college_id
        )
        VALUES ($1,$2)
        `,
        [userId, collegeId]
      );

    }

    res.json({
      success: true,
      message: "User created successfully"
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false,
      message: err.message
    });

  }

});


// LIST USERS
router.get("/users", async (req, res) => {

  try {

    const result = await db.query(`
      SELECT
        u.id,
        u.name,
        u.email as username,
        u.status,
        STRING_AGG(c.college_name, ', ') AS colleges
      FROM users u
      LEFT JOIN user_colleges uc
        ON uc.user_id = u.id
      LEFT JOIN colleges c
        ON c.id = uc.college_id
      GROUP BY u.id
      ORDER BY u.id DESC
    `);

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


// GET SINGLE USER
router.get("/users/:id", async (req, res) => {

  try {

    // USER DETAILS
    const userResult = await db.query(
      `
      SELECT
        id,
        name,
        email AS username,
        status
      FROM users
      WHERE id=$1
      `,
      [req.params.id]
    );

    // ASSIGNED COLLEGES
    const assignedResult = await db.query(
      `
      SELECT college_id
      FROM user_colleges
      WHERE user_id=$1
      `,
      [req.params.id]
    );

    // AVAILABLE COLLEGES
    const collegeResult = await db.query(
      `
      SELECT
        c.id,
        c.college_name
      FROM colleges c
      WHERE c.id NOT IN (
        SELECT college_id
        FROM user_colleges
        WHERE user_id != $1
      )
      ORDER BY c.college_name
      `,
      [req.params.id]
    );

    res.json({
      success: true,

      user: userResult.rows[0],

      colleges: assignedResult.rows.map(
        (x) => Number(x.college_id)
      ),

      availableColleges: collegeResult.rows
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false
    });

  }

});


// UPDATE USER
router.put("/users/:id", async (req, res) => {

  const {
    name,
    username,
    password,
    status,
    colleges
  } = req.body;

  try {

    let hashedPassword = "";

    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    if (password) {

      await db.query(
        `
        UPDATE users
        SET
          name=$1,
          email=$2,
          password=$3,
          status=$4
        WHERE id=$5
        `,
        [
          name,
          username,
          hashedPassword,
          status,
          req.params.id
        ]
      );

    } else {

      await db.query(
        `
        UPDATE users
        SET
          name=$1,
          email=$2,
          status=$3
        WHERE id=$4
        `,
        [
          name,
          username,
          status,
          req.params.id
        ]
      );

    }

    // DELETE OLD
    await db.query(
      `
      DELETE FROM user_colleges
      WHERE user_id=$1
      `,
      [req.params.id]
    );

    // INSERT NEW
    for (const collegeId of colleges) {

      await db.query(
        `
        INSERT INTO user_colleges
        (
          user_id,
          college_id
        )
        VALUES ($1,$2)
        `,
        [req.params.id, collegeId]
      );

    }

    res.json({
      success: true,
      message: "User updated successfully"
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false
    });

  }

});


// DELETE USER
router.delete("/users/:id", async (req, res) => {

  try {

    await db.query(
      `
      DELETE FROM users
      WHERE id=$1
      `,
      [req.params.id]
    );

    res.json({
      success: true,
      message: "User deleted successfully"
    });

  } catch (err) {

    console.log(err);

    res.json({
      success: false
    });

  }

});

module.exports = router;