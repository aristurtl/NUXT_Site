import express from "express"
import cors from "cors"

import authRoutes from "./routes/auth.js"
import employeeRoutes from "./routes/employee.js"
import adminRoutes from "./routes/admin.js"

const app = express()

app.use(cors())
app.use(express.json())
app.use("/uploads", express.static("uploads"))

app.use("/api", authRoutes)
app.use("/api", employeeRoutes)
app.use("/api", adminRoutes)

app.listen(5000, () =>
  console.log("Backend running on port 5000")
)
