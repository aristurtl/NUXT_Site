import express from "express"
import auth from "../middleware/auth.js"
import { db } from "../db.js"
import bcrypt from "bcrypt";

const router = express.Router()

router.get("/admin/employees", auth, (req, res) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Access denied" })

  db.query("SELECT * FROM employees", (err, rows) => {
    if (err) return res.status(500).json({ message: err.message })
    res.json(rows)
  })
})

router.delete('/admin/employee/:email', auth, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied. Admins only." });
    }

    const empEmail = req.params.email;
    const sql = "DELETE FROM users WHERE email = ?";

    db.query(sql, [empEmail], (err, result) => {
        if (err) {
            return res.status(500).json({ message: "Database error", error: err });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Employee not found" });
        }
        res.json({ message: "Employee deleted successfully" });
    });
});

router.post("/admin/add-user", auth, async (req, res) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Access denied" });

  const { email, password } = req.body;

  try {
    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, rows) => {
      if (rows.length > 0) return res.status(400).json({ message: "User already exists" });

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users (email, password, role) VALUES (?, ?, 'employee')",
        [email, hashedPassword],
        (err) => {
          if (err) return res.status(500).json({ message: err.message });
          res.json({ message: "New user account created successfully!" });
        }
      );
    });
  } catch (err) {
    res.status(500).json({ message: "Error" });
  }
});

export default router
