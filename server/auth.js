import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "./db.js";

const router = express.Router();

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });

router.post("/signup", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password || password.length < 6) {
    return res
      .status(400)
      .json({ message: "Enter an email and a password of 6+ characters" });
  }

  try {
    const hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      "INSERT INTO admins (email, password_hash) VALUES (?, ?)",
      [email, hash],
    );
    res.status(201).json({ token: createToken(result.insertId) });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ message: "This email is already registered" });
    }
    console.log(error);
    res.status(500).json({ message: "Something went wrong" });
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "Enter your email and password" });
  }

  const [rows] = await db.query("SELECT * FROM admins WHERE email = ?", [
    email,
  ]);
  const admin = rows[0];

  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }

  res.json({ token: createToken(admin.id) });
});

export default router;
