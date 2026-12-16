# StudentDesk - Student Record Management System

React + Express + MySQL, with JWT authentication and bcrypt password hashing.

```
student-management/
├── backend/   config, controllers, routes, middleware, models, database/schema.sql, scripts/createAdmin.js, server.js
└── frontend/  src/components, pages, services, context, App.js, index.js
```

## 1. Run locally

Requirements: Node.js 18+ and MySQL 8+.

**Database**
```bash
mysql -u root -p < backend/database/schema.sql
```
This creates `student_management`, all tables (users, students, assignments, assignment_submissions, attendance, events, activities), 13 sample students, and sample assignments, attendance, events and activities. Sample dates are relative to the day you run it, so the dashboard looks current.

**Upgrading an existing v1 database?** Don't re-run `schema.sql`. Run only the new tables and sample data:
```bash
mysql -u root -p < backend/database/upgrade_v2.sql
```
Each sample-data block only runs when its table is empty, so running it twice won't duplicate anything.

**Backend**
```bash
cd backend
npm install
cp .env.example .env      # then edit .env: DB_PASSWORD, JWT_SECRET
npm run create-admin      # creates the first admin (bcrypt-hashed) from ADMIN_* in .env
npm run dev               # http://localhost:5000
```
Generate a strong secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**Frontend** (new terminal)
```bash
cd frontend
npm install
cp .env.example .env      # REACT_APP_API_URL=http://localhost:5000/api
npm start                 # http://localhost:3000
```

**Local test login** (created by `npm run create-admin` with the .env defaults)
- Username/email: `admin` or `admin@example.com`
- Password: `Admin@12345`

Change `ADMIN_*` in `.env` before running the script to use your own credentials. Never reuse the sample password online.

## 2. Features added in v2

| Page | What it does |
|---|---|
| Dashboard | Attendance rate (last 30 days), assignment completion %, assignments due this week, recent attendance chart, current assignments with progress, today's activity schedule, upcoming events |
| Assignments | Create/edit/delete assignments for a department and/or year (or everyone). **Track** ticks off which students completed each one; completion % is calculated from that |
| Attendance | Pick a date and department, mark each student Present / Late / Absent, save in one click. Late counts as present in percentages |
| Schedule | Activity timetable with date, start/end time, location and status (Scheduled, In progress, Done, On hold) |
| Events | Campus events with category, date, time and location; upcoming events appear on the dashboard |
| Reports | Pick a period (7/30/90 days or all time) and department: summary cards, daily attendance chart, department comparison, per-student table (sortable, attendance below 75% flagged). **Download CSV** or **Print / Save as PDF** |
| Students > View | Per-student profile: attendance %, assignment %, current assignments with Completed / Pending / Overdue, recent attendance |

How percentages are calculated:
- Attendance % = (Present + Late) / all recorded days for the period.
- Assignment % = completed / assigned, where "assigned" means assignments targeting the student's department and year. In Reports, only assignments due inside the chosen period count.

## 3. Test checklist

1. Open `/dashboard` while logged out: you are redirected to `/login`.
2. Wrong password shows an error; correct login lands on the dashboard (counts match the database).
3. **Insert:** Students > Add student > fill the form > Add student. Confirm with `SELECT * FROM students ORDER BY id DESC LIMIT 1;`
4. **View:** the table lists records; check search (name/register no.), department filter, column sorting, pagination.
5. **Update:** Edit a row, change the phone, Save changes. Check the row in MySQL.
6. **Delete:** Delete shows a confirmation popup; confirm and the row disappears from the table and MySQL.
7. Add a student with an existing register number or email: you get a "already exists" error.
8. Logout: you return to `/login`; going back to `/dashboard` redirects again.

**New features**

9. Dashboard shows attendance %, assignment %, current assignments, today's activities and upcoming events from the sample data.
10. Assignments > Add assignment (leave department blank for everyone). Click **Track**, tick a student, Save: the progress bar and percentage update, and so does the dashboard.
11. Attendance: change a few students, click **Save**, reload the page: your marks are still there. Check `SELECT * FROM attendance WHERE attendance_date = CURDATE();`
12. Schedule and Events: add, edit and delete an item. An event dated today or later appears under Upcoming and on the dashboard.
13. Reports: change the period and department, **Download CSV** (opens in Excel), **Print / Save as PDF** (sidebar is hidden in the printout).
14. Students > View shows that student's attendance and assignments.

Quick API check:
```bash
TOKEN=$(curl -s -X POST localhost:5000/api/auth/login -H 'Content-Type: application/json' \
  -d '{"identifier":"admin","password":"Admin@12345"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")
curl -H "Authorization: Bearer $TOKEN" localhost:5000/api/students
```

## 4. API

| Method | Route | Notes |
|---|---|---|
| POST | /api/auth/login | `{identifier, password, remember}` |
| POST | /api/auth/logout | revokes the token |
| GET | /api/auth/profile | current admin |
| GET | /api/students | `search, department, sortBy, order, page, limit` |
| GET | /api/students/stats, /departments | dashboard data, filter options |
| GET/PUT/DELETE | /api/students/:id | |
| POST | /api/students | |

| GET | /api/students/:id/profile | attendance and assignment summary for one student |
| GET/POST | /api/assignments | list (with completed/target counts) / create |
| PUT/DELETE | /api/assignments/:id | |
| GET/PUT | /api/assignments/:id/submissions | students targeted by the assignment / save who completed it `{student_ids}` |
| GET | /api/attendance?date=&department= | every student with their status for that day, plus a summary |
| PUT | /api/attendance | bulk save `{date, records:[{student_id, status}]}` |
| GET/POST | /api/events, /api/activities | `?from=YYYY-MM-DD` on activities |
| PUT/DELETE | /api/events/:id, /api/activities/:id | |
| GET | /api/reports/overview | `from, to, department` |
| GET | /api/reports/students.csv | same filters, downloads CSV |
| GET | /api/dashboard/overview?today= | dashboard widgets |

All routes except login require `Authorization: Bearer <token>`.

## 5. Deploy for free

Order: database, then backend, then frontend, then update CORS.

### A. MySQL (Aiven free plan)
1. Sign up at aiven.io, create a **MySQL** service on the free plan (plans change, so check the current free tier; TiDB Cloud Serverless and Railway are alternatives).
2. From the service overview copy host, port, user, password, database name.
3. Create the tables: connect with the `mysql` CLI using those details and `--ssl-mode=REQUIRED`, then run the contents of `backend/database/schema.sql` (it already includes the v2 tables). On Aiven the database is usually `defaultdb`; either remove the `CREATE DATABASE`/`USE` lines and select that database, or create `student_management` first.
4. Create the admin from your machine: put the cloud credentials in `backend/.env` temporarily (`DB_SSL=true`), set a **strong** `ADMIN_PASSWORD`, run `npm run create-admin`, then restore your local `.env`.

### B. Backend on Render
1. Push the project to GitHub (`.env` files are git-ignored).
2. Render > New > Web Service > pick the repo.
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance type: Free
3. Environment variables (Render > Environment):

| Key | Value |
|---|---|
| DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME | from your MySQL provider |
| DB_SSL | `true` |
| JWT_SECRET | long random string |
| NODE_ENV | `production` |
| CLIENT_URL | your Vercel URL (set in step D; `http://localhost:3000` for now) |

4. Deploy, then open `https://<your-service>.onrender.com/api/health`: it should return `{"status":"ok"}`. The free tier sleeps after inactivity, so the first request can take about 30-60 seconds.

### C. Frontend on Vercel (or Netlify)
1. Vercel > Add New > Project > import the repo.
2. Root Directory: `frontend`. Framework preset: Create React App.
3. Environment variable: `REACT_APP_API_URL` = `https://<your-service>.onrender.com/api`
4. Deploy. `vercel.json` (and `public/_redirects` for Netlify) makes page refreshes on `/students` work.

### D. Configure CORS
In Render, set `CLIENT_URL` to your exact frontend origin with no trailing slash, e.g. `https://student-desk.vercel.app`. Several origins can be comma-separated. Redeploy the backend.

### E. Test the live site
Open the Vercel URL, log in with the admin you created in the cloud database, and repeat the checklist in section 3. If login fails with a network error, check `REACT_APP_API_URL` (rebuild after changing it) and `CLIENT_URL`.

## Security notes
- Passwords are stored as bcrypt hashes; SQL uses parameterised queries; sort columns are whitelisted.
- JWT secret and database credentials exist only in backend environment variables.
- Login is rate limited; helmet sets secure headers.
- Logout revokes the token in server memory (resets on restart). For multiple server instances, store revoked tokens in Redis or MySQL.
- `REACT_APP_API_URL` is public by design; it is not a secret.
