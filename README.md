# Nai Mentoring *(Working Title)*

A free Computer Science and tech career mentoring platform built for students from lower-income and underrepresented socioeconomic backgrounds.

> Formerly **Nai Tutors** — pivoted from academic tutoring to sustainable, experience-based CS and tech career mentoring.

## Overview

Many capable students hesitate to pursue Computer Science degrees or early tech careers because they lack access to practical guidance on university applications, portfolios, and pathways into the industry.

**v1** focuses on keeping things intentionally simple: a clean application form that validates submissions, stores applicants in PostgreSQL, and sends an email notification to the mentor so conversations can be managed directly without authentication or dashboard overhead.

## Tech Stack

**Current (v1 Backend)**
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express
- **Database:** PostgreSQL (`pg` / node-postgres with connection pooling)
- **Email Notifications:** Resend API
- **Config & Middleware:** `dotenv`, `cors`

**Planned**
- **v1 Frontend:** Vanilla HTML, CSS, and JavaScript
- **v2 Rewrite:** React + TypeScript frontend, authentication, and multi-mentor workflows

## Project Structure

```text
.
├── frontend/                              # Vanilla HTML/CSS/JS frontend (planned)
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                      # PostgreSQL connection pool setup
│   │   ├── controllers/
│   │   │   └── applicationController.js   # Input parsing, validation, DB writes, email trigger
│   │   ├── routes/
│   │   │   └── applicationRoutes.js       # Route definitions (next step)
│   │   ├── services/
│   │   │   └── emailService.js            # Resend email notification helper
│   │   └── server.js                      # Express app entry point and middleware
│   ├── .env                               # Local environment variables (gitignored)
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## Database Schema

Two relational tables with a one-to-many (`users` → `applications`) relationship so returning students keep their full application history without duplicating contact info:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(80) NOT NULL,
    last_name VARCHAR(80) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone_number VARCHAR(30),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    year_group VARCHAR(50) NOT NULL,
    eligibility_background TEXT NOT NULL,
    notes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    applied_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Privacy & Design Choices for v1
- **No passwords:** v1 has no login or user accounts, avoiding unnecessary authentication and credential-storage risks.
- **Self-declared eligibility:** Applicants describe their socioeconomic / widening-participation background as text instead of uploading sensitive financial or school documents.
- **Safe SQL & error handling:** All queries use parameterized placeholders (`$1`, `$2`, ...) to prevent SQL injection, and `500` responses return generic messages without exposing internal database errors.
- **Returning applicants:** Reapplying with the same email updates the user's details via `ON CONFLICT (email)` (preserving any existing phone number via `COALESCE`) and inserts a new row in `applications`.

## Local Setup

### Prerequisites
- Node.js (modern release with built-in `--watch` support)
- PostgreSQL (local installation with `psql` or pgAdmin)
- A [Resend](https://resend.com) account and API key

### 1. Clone and install backend dependencies
```bash
git clone <your-repo-url>
cd backend
npm install
```

### 2. Create the PostgreSQL database and tables
Create a database named `nai_tutors` (for example, `CREATE DATABASE nai_tutors;` in `psql`), connect to it (`\c nai_tutors`), and run the `CREATE TABLE` statements in the [Database Schema](#database-schema) section above.

### 3. Configure environment variables
Create a `.env` file inside the `backend/` folder:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/nai_tutors
RESEND_API_KEY=re_your_api_key_here
NOTIFY_EMAIL=your_email@example.com
```

> **Note:** Until a custom domain is verified in Resend, the sandbox sender (`onboarding@resend.dev`) only delivers to the email address registered on your Resend account. Make sure `.env` and `node_modules/` are included in your root `.gitignore`.

### 4. Run the server
Make sure `backend/package.json` includes `"type": "module"` and scripts:

```json
"scripts": {
  "start": "node src/server.js",
  "dev": "node --watch src/server.js"
}
```

Start the development server from inside `backend/`:

```bash
npm run dev
```

By default, the API runs at `http://localhost:3000`.

## API Endpoints

### `GET /api/health`
Checks that the Express server is running and can query PostgreSQL.

**Response (`200 OK`)**
```json
{
  "status": "Ok",
  "dbTime": "2026-12-17T23:00:00.000Z"
}
```

### `POST /api/applications` *(in progress — route wiring next)*
Validates and stores a mentoring application, then emails the mentor.

**Request Body (`application/json`)**
```json
{
  "firstName": "Alex",
  "lastName": "Student",
  "email": "alex@example.com",
  "phoneNumber": "",
  "yearGroup": "Year 13",
  "eligibilityBackground": "First-generation university applicant",
  "notes": "Interested in CS degree applications and first projects."
}
```

- **Required:** `firstName` (max 80), `lastName` (max 80), `email` (max 255), `yearGroup` (max 50), `eligibilityBackground`
- **Optional:** `phoneNumber` (max 30), `notes` *(blank values are stored as SQL `NULL`)*

**Responses**
- `201 Created`: `{ "message": "Application submitted successfully" }`
- `400 Bad Request`: `{ "error": "..." }` (missing required field, character limit exceeded, or invalid email format)
- `500 Internal Server Error`: `{ "error": "Failed to submit application" }`

## Roadmap

- [x] Express server setup & health-check route
- [x] PostgreSQL schema (`users` & `applications`) & connection pool
- [x] Resend email notification service
- [x] Application controller (parsing, validation, upsert & insert)
- [ ] Wire up `applicationRoutes.js` and mount `/api/applications` in `server.js`
- [ ] Wrap multi-table inserts in a PostgreSQL transaction
- [ ] Build v1 frontend landing page & application form (HTML, CSS, JS)
- [ ] Deploy v1 and onboard first mentee(s)
- [ ] Finalize project name and custom domain for emails
- [ ] Rebuild frontend in React & TypeScript (v2)

## License

See the [LICENSE](./LICENSE) file for details.