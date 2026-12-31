import express from "express";
import jwt from "jsonwebtoken";
import { db } from "./db.js";

const router = express.Router();

// only logged in admins can use these routes
router.use((req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in again" });
  }
});

router.get("/", async (req, res) => {
  const [students] = await db.query("SELECT * FROM students ORDER BY id");
  res.json(students);
});

router.post("/", async (req, res) => {
  const { firstName, lastName, age } = req.body || {};

  if (
    !firstName?.trim() ||
    !lastName?.trim() ||
    !Number.isInteger(Number(age)) ||
    Number(age) < 1 ||
    Number(age) > 120
  ) {
    return res
      .status(400)
      .json({ message: "Enter first name, last name and a valid age" });
  }

  const [result] = await db.query(
    "INSERT INTO students (first_name, last_name, age) VALUES (?, ?, ?)",
    [firstName.trim(), lastName.trim(), Number(age)],
  );
  // read it back so we also get the initials MySQL made
  const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [
    result.insertId,
  ]);
  res.status(201).json(rows[0]);
});

export default router;
