import { Router } from "express"
import { submitApplication } from "../controllers/applicationController.js"
import { rateLimit } from "express-rate-limit"

const router = Router()
const applicationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        error: "Too many applications submitted, please try again later."
    }
})



router.post("/", applicationLimiter, submitApplication)

export default router
