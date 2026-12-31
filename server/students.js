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

// returns the clean values, or null if something is wrong
function readStudent(body = {}) {
  const firstName = body.firstName?.trim();
  const lastName = body.lastName?.trim();
  const age = Number(body.age);
  if (!firstName || !lastName || !Number.isInteger(age) || age < 1 || age > 120)
    return null;
  return [firstName, lastName, age];
}

const invalid = { message: "Enter first name, last name and a valid age" };

async function findStudent(id) {
  const [rows] = await db.query("SELECT * FROM students WHERE id = ?", [id]);
  return rows[0];
}

const PER_PAGE = 8;

router.get("/", async (req, res) => {
  const search = `%${String(req.query.search || "").trim()}%`;
  const where = "WHERE CONCAT(first_name, ' ', last_name) LIKE ?";

  const [[{ total }]] = await db.query(
    `SELECT COUNT(*) AS total FROM students ${where}`,
    [search],
  );
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(Math.max(1, parseInt(req.query.page) || 1), totalPages);

  // serial_no is the position in the full list, so it stays the same while searching
  const [students] = await db.query(
    `SELECT * FROM (
       SELECT *, ROW_NUMBER() OVER (ORDER BY id) AS serial_no FROM students
     ) AS numbered
     ${where} ORDER BY id LIMIT ? OFFSET ?`,
    [search, PER_PAGE, (page - 1) * PER_PAGE],
  );

  res.json({ students, page, totalPages });
});

router.post("/", async (req, res) => {
  const values = readStudent(req.body);
  if (!values) return res.status(400).json(invalid);

  const [result] = await db.query(
    "INSERT INTO students (first_name, last_name, age) VALUES (?, ?, ?)",
    values,
    );
      await db.query(
        "UPDATE students SET student_code = CONCAT('ID', id) WHERE id = ?",
        [result.insertId],
      );
  res.status(201).json(await findStudent(result.insertId));
});

router.put("/:id", async (req, res) => {
  const values = readStudent(req.body);
  if (!values) return res.status(400).json(invalid);

  await db.query(
    "UPDATE students SET first_name = ?, last_name = ?, age = ? WHERE id = ?",
    [...values, req.params.id],
  );
  const student = await findStudent(req.params.id);
  if (!student) return res.status(404).json({ message: "Student not found" });
  res.json(student);
});

router.delete("/:id", async (req, res) => {
  await db.query("DELETE FROM students WHERE id = ?", [req.params.id]);
  res.json({ message: "Student deleted" });
});

export default router;
