import express from "express"
import multer from "multer"
import path from "path"
import auth from "../middleware/auth.js"
import { db } from "../db.js"

const router = express.Router()

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    const emailSafe = req.user.email.replace(/[@.]/g, "_")
    const ext = path.extname(file.originalname)

    let filename = ""
    if (file.fieldname === "aadhaar") {
      filename = `${emailSafe}_aadhaar${ext}`
    } else if (file.fieldname === "pan") {
      filename = `${emailSafe}_pan${ext}`
    }

    cb(null, filename)
  }
})

const upload = multer({ storage })

router.get("/employee/me", auth, (req, res) => {
  db.query(
    "SELECT * FROM employees WHERE email=?",
    [req.user.email],
    (err, rows) => {
      if (err) return res.status(500).json({ message: err.message })
      if (!rows.length)
        return res.json({ message: "No employee profile found" })

      res.json(rows[0])
    }
  )
})

router.post(
  "/employee",
  auth,
  upload.fields([
    { name: "aadhaar", maxCount: 1 },
    { name: "pan", maxCount: 1 }
  ]),
  (req, res) => {
    const { name, designation, phone, location } = req.body; // Extract new fields
    const { id, email } = req.user;

    const aadhaarFile = req.files?.aadhaar?.[0]?.filename || null
    const panFile = req.files?.pan?.[0]?.filename || null

    const sql = `
      INSERT INTO employees 
  (user_id, email, name, designation, phone, location, aadhaar_file, pan_file)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    designation = VALUES(designation),
    phone = VALUES(phone),
    location = VALUES(location),
    aadhaar_file = IFNULL(VALUES(aadhaar_file), aadhaar_file),
    pan_file = IFNULL(VALUES(pan_file), pan_file)
    `

    db.query(
      sql,
      [id, email, name, designation, phone, location, aadhaarFile, panFile],
      err => {
        if (err) return res.status(500).json({ message: err.message })
        res.json({ message: "Employee profile saved successfully" })
      }
    )
  }
)

export default router
