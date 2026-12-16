import express from "express"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config(); // Stores .env pair values in process.env
const PORT = process.env.PORT || 3000
const app = express()

// Middleware

app.use(cors())
app.use(express.json())

// Routes

app.get("/api/health", (req, res) => res.json({status: "Ok"}))


app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))