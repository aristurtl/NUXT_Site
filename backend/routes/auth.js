import express from "express"
import jwt from "jsonwebtoken"
import { db } from "../db.js"
import bcrypt from "bcrypt";

const router = express.Router()
const SECRET = "mysecretkey"


router.post("/login", (req, res) => {
  const { email, password } = req.body

  const sql = "SELECT * FROM users WHERE email=?"
  
  db.query(sql, [email], async (err, result) => {
    if (err) return res.status(500).json({ message: err.message })
    
    if (!result.length)
      return res.status(401).json({ message: "User not found" })

    const user = result[0]

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      
      if (!isMatch) {
        return res.status(401).json({ message: "Incorrect password" });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        SECRET,
        { expiresIn: "1h" }
      )

      res.json({
        token,
        id: user.id,
        email: user.email,
        role: user.role
      })
      
    } catch (error) {
      return res.status(500).json({ message: "Error during password verification" });
    }
  })
})

export default router
