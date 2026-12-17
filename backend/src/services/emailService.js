import { Resend } from "resend"
import dotenv from "dotenv"

dotenv.config()
const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendApplicationNotification(data) {
    const {
        firstName,
        lastName,
        email,
        phoneNumber,
        yearGroup,
        eligibilityBackground,
        notes,
    } = data 

    const {error} = await resend.emails.send({
        from: 'Nai Mentoring <onboarding@resend.dev>',
        to: process.env.NOTIFY_EMAIL,
        subject: `New Mentoring Application: ${firstName} ${lastName}`,
        text: [
        `Name: ${firstName} ${lastName}`,
        `Email: ${email}`,
        `Number: ${phoneNumber || `Not Provided`}`,
        `Year Group: ${yearGroup}`,
        `Background: ${eligibilityBackground}`,
        `Additional Information: ${notes || `Not Provided`}`].join("\n"),
     })

     if (error) {
        throw new Error(`Email failed: ${error.message}`)
     }
}
