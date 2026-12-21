# Student Grade Management System (SGMS)

SGMS is a role-based web application for managing student records, courses, teacher assignments, and course marks. Administrators maintain academic data, teachers manage marks for assigned courses, and students view their profiles and results.

## Features

- **Role-based access:** `ADMIN`, `TEACHER`, and `STUDENT` roles, enforced by JWT authentication and authorization middleware.
- **Student records:** Admin CSV import and student listing; students can register against a preloaded roll number and matching name.
- **Course management:** Create, update, list, and CSV-import courses; assign teachers to courses.
- **Marks management:** Teachers can upload marks by CSV and view results for their assigned courses. Existing student/course marks are updated on re-upload.
- **Student portal:** Students can view their profile and marks by course and semester.
- **Web interface:** Static HTML, CSS, and JavaScript pages served by Express for login/registration and role-specific dashboards.
- **Relational persistence:** PostgreSQL database managed with Prisma ORM.

## Technology Stack

- Node.js (20 or later recommended) and Express 5
- PostgreSQL
- Prisma ORM 6
- Vanilla HTML, CSS, and JavaScript
- JWT (`jsonwebtoken`) and password hashing with `bcryptjs`
- CSV parsing with `csv-parser`; CSV uploads handled with Multer

## Application Structure

```text
.
├── config/              # Prisma client
├── controllers/         # HTTP handlers
├── services/            # Business logic and database operations
├── routes/              # Express API routes
├── middlewares/         # Authentication, role checks, uploads, errors
├── prisma/              # Schema, migrations, and admin seed script
├── frontend/            # Static UI, styles, and browser-side JavaScript
├── utils/               # JWT generation and CSV parsing
├── uploads/             # Temporary CSV upload storage
├── prisma.config.ts     # Prisma CLI configuration and seed command
└── server.js            # Express application entry point
```

## Prerequisites

- Node.js 20+ and npm
- PostgreSQL database
- Git

## Local Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/<your-username>/<your-repository>.git
   cd <your-repository>
   npm install
   ```

2. Create a `.env` file in the project root:

   ```dotenv
   # Runtime connection used by the Prisma schema
   DATABASE_URL="postgresql://postgres:your-password@localhost:5432/sgms?schema=public"

   # Connection used by Prisma CLI migrations (can be the same URL locally)
   DIRECT_URL="postgresql://postgres:your-password@localhost:5432/sgms?schema=public"

   JWT_SECRET="replace-with-a-long-random-secret"
   JWT_EXPIRES_IN="1d"

   # Used to create the initial administrator
   ADMIN_EMAIL="admin@example.com"
   ADMIN_PASSWORD="replace-with-a-strong-password"
   ```

   Create the `sgms` database in PostgreSQL before running migrations. Keep `.env` out of version control; it is ignored by `.gitignore`.

3. Generate the Prisma client and apply the database migrations:

   ```bash
   npx prisma generate
   npx prisma migrate dev
   ```

4. Create the initial admin account:

   ```bash
   npx prisma db seed
   ```

   The seed command reads `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The password is hashed before it is stored.

5. Start the application:

   ```bash
   node server.js
   ```

   Open [http://localhost:3000](http://localhost:3000). Express serves the frontend and API from the same origin. The application currently listens on port **3000**.

> `package.json` does not currently define `start` or `dev` scripts; use `node server.js` to start the server.

## User Setup Flow

1. Sign in with the seeded administrator account.
2. As admin, import student and course CSV files, or create courses through the API.
3. Create teacher accounts and assign teachers to courses.
4. Students register using a preloaded roll number and the name matching the student record.
5. Teachers sign in and upload marks for courses assigned to them.

## CSV Import Formats

CSV headers must match exactly. Uploads accept one `.csv` file of up to 2 MB; the multipart form field name is `file`.

### Students — `POST /api/students/upload`

```csv
roll_no,name,department,semester
IT2026001,Aarav Sharma,Information Technology,1
IT2026002,Diya Patel,Information Technology,1
```

Semester must be an integer from 1 to 8. Roll numbers must be unique and must not already exist.

### Courses — `POST /api/courses/upload`

```csv
course_code,course_name,credits,semester
IT101,Programming Fundamentals,4,1
IT102,Database Systems,3,2
```

Credits must be a positive integer; semester must be from 1 to 8. Course codes must be unique.

### Marks — `POST /api/marks/upload/:courseId`

```csv
roll_no,marks
IT2026001,87.50
IT2026002,91
```

Marks must be between 0 and 100, with up to two decimal places. Every roll number must exist, and the authenticated teacher must be assigned to the course.

## API Overview

All API routes are prefixed with `/api`. Protected routes require:

```http
Authorization: Bearer <jwt>
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Sign in and receive a JWT |
| `POST` | `/api/auth/register` | Public | Register a student against an imported record |
| `POST` | `/api/students/upload` | Admin | Import students from CSV |
| `GET` | `/api/students` | Admin | List students |
| `GET` | `/api/students/me` | Student | View own profile |
| `GET` | `/api/students/me/marks` | Student | View own marks |
| `POST` | `/api/teachers` | Admin | Create a teacher account |
| `GET` | `/api/teachers` | Admin | List teachers |
| `GET` | `/api/teachers/:id` | Admin | View a teacher |
| `GET` | `/api/teachers/courses` | Admin, Teacher | View teacher/course assignments |
| `GET` | `/api/courses` | Admin | List courses |
| `GET` | `/api/courses/:id` | Admin | View a course |
| `POST` | `/api/courses` | Admin | Create a course |
| `PATCH` | `/api/courses/:id` | Admin | Update a course |
| `POST` | `/api/courses/upload` | Admin | Import courses from CSV |
| `POST` | `/api/courses/:id/assign-teacher` | Admin | Assign a teacher to a course |
| `POST` | `/api/marks/upload/:courseId` | Assigned Teacher | Import or update course marks from CSV |
| `GET` | `/api/marks/:courseId` | Assigned Teacher | View marks for a course |
| `GET` | `/api/marks/:courseId/:rollNo` | Assigned Teacher | View one student's marks in a course |

### Example: Sign In

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@example.com","password":"your-admin-password"}'
```

A successful response includes the user role and a token. Use that token as a Bearer token for protected endpoints.

## Data Model

The Prisma schema defines these main entities:

- **User** — unique email, password hash, and role.
- **Student** — name, unique roll number, department, semester, and optional linked user account.
- **Teacher** — teacher profile linked to a user account.
- **Course** — unique course code, name, credits, and semester.
- **TeacherCourse** — many-to-many teacher/course assignment with a composite key.
- **Mark** — student/course mark; one mark record per student and course.

## Security Notes

- Store strong, unique values for `JWT_SECRET` and the admin password; do not commit secrets or production `.env` files.
- Passwords are stored as bcrypt hashes. API access is checked against the authenticated account's current database role.
- Use HTTPS and appropriately restricted database credentials when deploying beyond local development.
- This project is an academic application; review and harden deployment settings before using it with real student data.

## Development Notes

- Apply schema changes using Prisma migrations and commit the migration files with the corresponding code changes.
- CSV uploads are written temporarily to `uploads/` and removed after processing.
- The current `npm test` command is only a placeholder and exits with an error; automated tests are not configured yet.
