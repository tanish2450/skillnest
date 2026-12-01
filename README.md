# SkillNest – Smart Student Learning & Digital Library

A student learning platform that combines a skill tracker, learning goals, a digital
library and rule-based "AI" recommendations.

**Live app:** https://skillnest-six-zeta.vercel.app · **API health:** https://skillnest-six-zeta.vercel.app/api/health

**Online reader:** every library book is linked to a free, legally published online book on the same topic (e.g. *Eloquent JavaScript*, *Pro Git*, *Think Python*). While a student has the book borrowed, **My Books → Read** opens it inside SkillNest (`read.html`); returning the book locks it again. Admins can preview it and edit the link in **Admin → Books**.

**Current stage: 4 – Authentication** (bcrypt password hashing, JWT login, role checks).
Login, registration, profile and the admin *Users* tab use the real backend and
MongoDB Atlas. The other features still use the frontend's sample data until they
are connected in Stages 5–9.

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer (check with `node --version`)
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) cluster (see below)

## Set up MongoDB Atlas (one time)

1. Sign up at mongodb.com/atlas and create a **free (M0) cluster**.
2. **Database Access** → *Add New Database User* → choose a username and password.
   Use letters and numbers only in the password (symbols like `@ : / ?` must be URL-encoded).
3. **Network Access** → *Add IP Address* → *Add Current IP Address*
   (or `0.0.0.0/0` to allow any network, e.g. college Wi-Fi with changing IPs).
4. **Database** → *Connect* → *Drivers* → copy the connection string. It looks like
   `mongodb+srv://myuser:<db_password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`
5. In `backend/.env`, set `MONGO_URI` to that string, **replace `<db_password>`** with your
   password, and **add `skillnest` after the `/`**, before the `?`:
   ```
   MONGO_URI=mongodb+srv://myuser:MyPass123@cluster0.abcde.mongodb.net/skillnest?retryWrites=true&w=majority&appName=Cluster0
   ```
6. Load the demo data: `cd backend` then `npm run seed`.

## How to run

### Option A – through the backend (recommended)

```bash
cd skillnest/backend
npm install          # first time only
npm run seed         # first time only: loads the demo data into MongoDB
npm run dev          # restarts automatically when you save a file
```

Then open **http://localhost:5000**. Express serves the frontend and the API on the
same address. Check the API at **http://localhost:5000/api/health**. It should
report `"database": "connected"`.

`npm run seed` **deletes all SkillNest data** and loads the demo data again, which is
handy when you want a clean start. `npm run seed:destroy` only deletes.

`backend/.env` holds the settings (port, database URL, JWT secret, AI key).
It is already created for local development. On a new machine, copy
`.env.example` to `.env` and fill it in. Never commit `.env`; `.gitignore` already
excludes it.

### Option B – Live Server

Since Stage 4 the login needs the backend, so **keep `npm run dev` running** and
open the frontend with VS Code's *Live Server* extension (port 5500, already allowed
in `CLIENT_URLS`). Double-clicking the HTML files (`file://`) no longer works for
logging in; use Option A or Live Server.

### Demo accounts (created by the seed script and in the frontend prototype)

| Role    | Email                   | Password   |
|---------|-------------------------|------------|
| Student | student@skillnest.com   | student123 |
| Admin   | admin@skillnest.com     | admin123   |

## Deploy on Vercel (via GitHub)

The same code runs locally and on Vercel:

- `vercel.json` serves `frontend/` as static files and sends every `/api/...`
  request to `api/index.js`.
- `api/index.js` hands the request to the Express app in `backend/app.js`.
- The MongoDB connection opens on the first request and is then reused.

**One-time setup**

1. **Atlas → Network Access:** add `0.0.0.0/0` (allow access from anywhere).
   Vercel's servers don't have fixed IP addresses. The database password still protects the data.
2. **GitHub:** create an empty repository (no README, no .gitignore), then push this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/skillnest.git
   git branch -M main
   git push -u origin main
   ```
3. **Vercel:** *Add New… → Project → Import* your GitHub repo.
   - Framework Preset: **Other**. Root Directory: leave as `./`.
     `vercel.json` already sets the output settings. Vercel installs the dependencies listed in the
     root `package.json` (the same ones as `backend/package.json`) and bundles them into the API function.
   - **Environment Variables:** add these, copying the values from `backend/.env`:
     | Name | Value |
     |------|-------|
     | `MONGO_URI` | your Atlas connection string |
     | `JWT_SECRET` | your long random secret |
     | `JWT_EXPIRES_IN` | `7d` |
     | `NODE_ENV` | `production` |
   - Click **Deploy**.
4. Open `https://<your-project>.vercel.app/api/health`. It should show `"database": "connected"`.

**After that:** every `git push` to `main` redeploys the site automatically.
If you change an environment variable in Vercel, click *Redeploy* for it to take effect.

**Notes**
- When you add a backend package, add it to **both** `backend/package.json` and the root
  `package.json`, otherwise the API on Vercel fails with "Cannot find module".
- If the API cannot start, `/api/...` answers with the reason (for example a missing `JWT_SECRET`).
- To reset the data, run `npm run seed` **on your computer**. It uses the same Atlas
  database, so the live site sees the change. Seeding refuses to run with `NODE_ENV=production`.
- On Vercel the login rate limit counts per server instance, so it is less strict than locally.
- The first request after a quiet period can take a second or two (a "cold start").

## Folder structure

```
skillnest/
├── README.md
├── vercel.json               Vercel: serve frontend/, send /api/* to api/index.js
├── package.json              Node version + backend dependencies for Vercel (keep in sync with backend/package.json)
├── api/
│   └── index.js              Vercel entry point → backend/app.js
├── frontend/                 Stage 1 – HTML/CSS/JS prototype
│   ├── *.html                13 pages (home, login, dashboard, skills, library, admin…)
│   ├── css/style.css
│   └── js/
│       ├── api.js            MOCK API – later rewritten to call the backend with fetch()
│       ├── data.js           sample data (shaped like the MongoDB models)
│       ├── recommender.js    rule-based recommendation engine
│       ├── ui.js, charts.js  shared helpers
│       └── <page>.js         one script per page
│
└── backend/                  Stage 2 – Express REST API
    ├── app.js                builds the Express app: CORS → JSON → /api → static frontend → errors
    ├── server.js             local start: connect to MongoDB, then app.listen(5000)
    ├── package.json          scripts: npm start / npm run dev
    ├── .env.example          template for settings (copy to .env)
    ├── .env                  your real settings – NOT committed
    ├── config/
    │   ├── config.js         reads .env in one place, checks the JWT secret
    │   └── db.js             connects to MongoDB, explains common Atlas errors
    ├── models/               Stage 3 – Mongoose schemas (one file per collection)
    │   ├── index.js          const { User, Book } = require("../models")
    │   └── User.js, Skill.js, StudentSkill.js, Book.js, BorrowRecord.js,
    │       LearningGoal.js, Resource.js, Recommendation.js, RoadmapProgress.js
    ├── seed/
    │   ├── seedData.js       demo users, skills, books, loans, goals, resources
    │   └── seed.js           npm run seed – wipes and refills the database
    ├── routes/               URL + HTTP method → validation → controller
    │   ├── index.js          mounts every route file under /api, plus /api/health
    │   └── authRoutes.js, skillRoutes.js, studentSkillRoutes.js, bookRoutes.js,
    │       borrowRoutes.js, goalRoutes.js, recommendationRoutes.js,
    │       resourceRoutes.js, adminRoutes.js
    ├── controllers/          the logic for each endpoint (501 until its stage)
    ├── middleware/
    │   ├── validate.js       input validation rules (required, isEmail, isInt…)
    │   ├── authMiddleware.js protect (valid JWT → req.user) / adminOnly (403)
    │   ├── rateLimit.js      limits failed logins and sign-ups per IP
    │   ├── errorMiddleware.js 404 + one JSON shape for every error
    │   └── logger.js         prints "POST /api/auth/login 400 3ms"
    └── utils/
        ├── ApiError.js       throw new ApiError(404, "Book not found")
        ├── token.js          creates / checks JWT login tokens
        ├── constants.js      roles, proficiency levels, loan rules…
        └── notImplemented.js the 501 placeholder response
```

Coming later: `services/` (Stage 9, recommendation engine + optional AI API).

### Data model

| Model | Main fields | Notes |
|-------|-------------|-------|
| User | name, email, password, department, semester, role | email unique; password hashed with bcrypt, hidden from queries and JSON |
| Skill | name, category, description | name unique |
| StudentSkill | studentId → User, skillId → Skill, proficiency, progress | one row per student + skill |
| Book | title, author, category, isbn, totalCopies, availableCopies | isbn unique; available ≤ total; text index for search |
| BorrowRecord | studentId → User, bookId → Book, borrowDate, dueDate, returnDate, status | `isOverdue` worked out from dueDate |
| LearningGoal | studentId → User, title, targetDate, progress, status | |
| Resource | title, url, skill, type | used by the recommender |
| Recommendation | studentId → User, track, recommendedSkills, recommendedBooks → Book, resources → Resource, roadmap | Stage 9 |
| RoadmapProgress | studentId → User (unique), track, completed[] | one per student |

### How a request flows

```
POST /api/auth/register
  → app.js           express.json() reads the body
  → routes/index.js  "/auth" → authRoutes.js
  → authRoutes.js    validate({...})  ── invalid? → 400 with field errors
  → authController   register()       ── saves the user (bcrypt hash), returns { token, user }
  → any error        errorMiddleware  → { "message": "..." }
```

### How login works (Stage 4)

1. `POST /api/auth/login` checks the password with bcrypt and returns
   `{ token, user }`. The token is a JWT signed with `JWT_SECRET`, valid for
   `JWT_EXPIRES_IN` (7 days).
2. The frontend stores the token in `localStorage` and sends it with every request:
   `Authorization: Bearer <token>`.
3. `protect` checks the token, loads the user into `req.user`, and answers **401**
   if the token is missing, invalid or expired, or the account was deleted.
   `adminOnly` answers **403** for non-admins.
4. Changing your password raises the user's `tokenVersion`, so every older token
   (for example on another device) stops working. The response includes a fresh token.
5. Logging out deletes the token in the browser.

Security details:
- Sign-up always creates a **student**. Only an admin can make someone an admin.
- Login gives the same "Invalid email or password" for an unknown email and a wrong password.
- After 10 failed logins in 15 minutes from one IP, login answers 429 for the rest of that window.
- Passwords (and `tokenVersion`) are never sent to the browser.
- Admins can't remove their own admin role or delete their own account, and users
  with books still out can't be deleted.

### Mock data bridge (until Stages 5–9)

Pages that aren't connected yet (skills, library, goals, …) still read sample data
from `localStorage`. `frontend/js/api.js` matches the logged-in real user to that
sample data **by email**, so the demo student still sees their sample skills and books.
A newly registered account starts with empty sample data.

## API endpoints

Responses are JSON. Protected routes need the header `Authorization: Bearer <token>`.
Errors always look like
`{ "message": "...", "errors": { "field": "..." } }` (`errors` only for validation).

| Method | Endpoint                          | Access   | Built in |
|--------|-----------------------------------|----------|----------|
| GET    | /api/health                       | Public   | ✅ Stage 2 (database status since Stage 3) |
| POST   | /api/auth/register                | Public   | ✅ Stage 4 |
| POST   | /api/auth/login                   | Public   | ✅ Stage 4 |
| GET    | /api/auth/profile                 | User     | ✅ Stage 4 |
| PUT    | /api/auth/profile                 | User     | ✅ Stage 4 |
| GET    | /api/skills                       | User     | Stage 5 |
| POST   | /api/skills                       | Admin    | Stage 5 |
| PUT    | /api/skills/:id                   | Admin    | Stage 5 |
| DELETE | /api/skills/:id                   | Admin    | Stage 5 |
| GET    | /api/student-skills               | Student  | Stage 5 |
| POST   | /api/student-skills               | Student  | Stage 5 |
| PUT    | /api/student-skills/:id           | Student  | Stage 5 |
| DELETE | /api/student-skills/:id           | Student  | Stage 5 |
| GET    | /api/books?search=&category=      | User     | Stage 6 |
| GET    | /api/books/:id                    | User     | Stage 6 |
| POST   | /api/books                        | Admin    | Stage 6 |
| PUT    | /api/books/:id                    | Admin    | Stage 6 |
| DELETE | /api/books/:id                    | Admin    | Stage 6 |
| GET    | /api/resources                    | User     | Stage 6 |
| POST   | /api/resources                    | Admin    | Stage 6 |
| PUT    | /api/resources/:id                | Admin    | Stage 6 |
| DELETE | /api/resources/:id                | Admin    | Stage 6 |
| POST   | /api/borrow                       | Student  | Stage 7 |
| PUT    | /api/borrow/:id/return            | Student/Admin | Stage 7 |
| GET    | /api/borrow/my-books              | Student  | Stage 7 |
| GET    | /api/borrow                       | Admin    | Stage 7 |
| GET    | /api/goals                        | Student  | Stage 8 |
| POST   | /api/goals                        | Student  | Stage 8 |
| PUT    | /api/goals/:id                    | Student  | Stage 8 |
| DELETE | /api/goals/:id                    | Student  | Stage 8 |
| GET    | /api/recommendations              | Student  | Stage 9 |
| POST   | /api/recommendations/generate     | Student  | Stage 9 |
| GET    | /api/roadmap                      | Student  | Stage 9 |
| PUT    | /api/roadmap                      | Student  | Stage 9 |
| GET    | /api/admin/users                  | Admin    | ✅ Stage 4 |
| PUT    | /api/admin/users/:id              | Admin    | ✅ Stage 4 |
| DELETE | /api/admin/users/:id              | Admin    | ✅ Stage 4 |
| GET    | /api/admin/stats                  | Admin    | Stage 7 |

Input validation is already active on every route. Try it:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"bad","password":"123"}'
# 400 {"message":"Please check the highlighted fields.",
#      "errors":{"name":"Name must be at least 2 characters.", ...}}
```

## Development stages

1. ✅ Frontend UI and navigation with sample data
2. ✅ Express backend: server, routes, controllers (placeholders), validation, errors
3. ✅ Connect MongoDB with Mongoose (models + seed script, MongoDB Atlas)
4. ✅ Authentication (bcrypt password hashing, JWT, role middleware)
5. ⬜ Connect the skill tracker
6. ⬜ Digital library (+ learning resources)
7. ⬜ Borrowing / returning (+ admin statistics)
8. ⬜ Learning goals
9. ⬜ AI recommendations + roadmap (`recommender.js` moves to `backend/services/`,
   with an optional AI API key in `.env`)
