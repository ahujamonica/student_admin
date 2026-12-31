import express from "express";
import cors from "cors";
import { db } from "./db.js";
import authRoutes from "./auth.js";
import studentRoutes from "./students.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());
app.use("/api/students", studentRoutes);
app.use("/api/auth", authRoutes);

// check that the server can talk to the database
app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ message: "Server and database are working" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database connection failed" });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server running on port ${port}`));
