# Student Notes Sharing System

Minor project (B.Tech CSE, LNCTE Bhopal, 2026-27) - a web platform where students upload, organise, search, view and download notes.
Stack: HTML + CSS + JavaScript (frontend), Node.js + Express.js (backend), MySQL (database).

## Folder structure
```
frontend/   pages/ (9 HTML pages)  css/style.css  js/ (api.js wrapper, layout.js, one script per page)
backend/    src/ config, routes, controllers, services, middleware, utils, server.js, dbInit.js, selfTest.js
database/   schema.sql  (users, categories, notes, downloads, activity_log)
uploads/    stored note files (NOT served directly, NOT committed to Git)
```

## Setup (about 5 minutes)
1. Install **Node.js LTS** and **MySQL 8** (make sure the MySQL server is running).
2. Open a terminal in the `backend` folder:
   ```
   npm install
   copy .env.example .env        (Windows)   |   cp .env.example .env   (Linux/macOS)
   ```
3. Edit `backend/.env`: set `DB_USER`, `DB_PASSWORD` and a long random `JWT_SECRET`.
4. Create the database, tables, 100 sample categories and two demo accounts:
   ```
   npm run db:init
   ```
5. Start the server and open **http://localhost:3000**
   ```
   npm start
   ```

Demo accounts (created by `db:init` - change or delete them before any real use):
| Role | Email | Password |
|---|---|---|
| Administrator | admin@college.edu | Admin@1234 |
| Student | student@college.edu | Student@1234 |

New users can register themselves; they are always created as **students** (the role is set by the server).

## What is implemented (the 7 modules of the report)
1. **Registration & login** - bcrypt hashing, JWT, same error message for wrong email/password, deactivated users blocked.
2. **Profile** - edit name/branch/semester, change password; email and role cannot be changed.
3. **Notes management** - upload with title, description, branch, semester, subject, unit; edit/delete only own notes (admin can delete any).
4. **Search & filter** - keyword + branch/semester/subject/unit, parameterised SQL, pagination.
5. **Details & download** - details page; download only for Published notes; server path never exposed.
6. **Administrator** - users (deactivate/reactivate), categories (add/delete), notes (Published / Under Review / Removed, delete), activity log.
7. **File management** - allowed types PDF/DOC/DOCX/PPT/PPTX, 10 MB limit, generated file names, files stored outside the public folder, orphan files cleaned up.

Security: helmet, cors, express-rate-limit, express-validator, JWT, bcrypt, role + ownership checks, parameterised queries, path-traversal protection.

## API summary
| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET / PUT | /api/users/me | Logged in |
| PUT | /api/users/me/password | Logged in |
| POST | /api/notes | Logged in (multipart: title, description, branch, semester, subject, unit, file) |
| GET | /api/notes?keyword=&branch=&semester=&subject=&unit=&page=&size= | Logged in |
| GET | /api/notes/mine, /api/notes/:id, /api/notes/:id/download | Logged in |
| PUT / DELETE | /api/notes/:id | Owner (DELETE also admin) |
| GET | /api/categories | Logged in |
| GET | /api/admin/stats, /users, /notes, /categories | Admin |
| PATCH | /api/admin/users/:id/status, /api/admin/notes/:id/status | Admin |
| DELETE | /api/admin/notes/:id, /api/admin/categories/:id | Admin |
| POST / PUT | /api/admin/categories(/:id) | Admin |

Every response has the form `{ "success": true|false, "message": "...", "data": ... }`.

## Testing
With the server running, in another terminal (inside `backend`):
```
npm test
```
`selfTest.js` runs the API test cases TC-A1..A8, TC-N1..N8, TC-S1..S7 and TC-D1..D8 from Chapter 7 of the report against the running server and prints PASS/FAIL for each.
(It creates a few test users/notes in the database; run it on a development database.)

## Notes for the viva
- The role is never read from a request body - see `authService.register`.
- Search never concatenates user input - see `searchService.js`; only the fixed filter names are in the SQL text.
- Download uses `path.basename()` on the stored name - see `utils/fileHelper.js`.
- All validation is done on the server (`middleware/rules.js`); the browser checks are only for convenience.
