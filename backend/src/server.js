import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import pool from "./config/db.js"
import applicationRouter from "./routes/applicationRoutes.js"

dotenv.config(); // Stores .env pair values in process.env
const PORT = process.env.PORT || 3000
const app = express()

// Middleware

app.use(cors())
app.use(express.json())

// Routes

app.get("/api/health", async (req, res) => {
    try {
    const result = await pool.query("SELECT NOW()")
    res.status(200).json({status: "Ok", dbTime: result.rows[0].now})
    } catch(err) {
        console.error(err)
        res.status(500).json({status: "Error", error: "Database connection failed"})
    }})

app.use("/api/applications", applicationRouter)

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))