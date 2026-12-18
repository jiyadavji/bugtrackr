# BugTrackr

A small full-stack issue tracker built with the MERN stack. Users register, create projects, and manage bug tickets on a three-column board (To do / In progress / Done).

## Features
- Register and login with JWT authentication (passwords hashed with bcrypt)
- Create and delete projects (deleting a project also deletes its tickets)
- Create, edit and delete tickets with title, description, priority (low/medium/high), status and assignee
- Board view with three status columns; change a ticket's status from a dropdown
- Filter tickets by priority
- Validation on client and server, consistent JSON error responses, ownership checks (you can only see your own projects)

## Technologies
MongoDB + Mongoose, Express.js, React 18 (Vite, React Router, Axios), Node.js, JWT, bcryptjs, Jest + Supertest

## Architecture
```
bugtrackr/
  server/
    src/
      models/       User, Project, Ticket (Mongoose schemas + validation)
      controllers/  business logic for auth, users, projects, tickets
      routes/       URL -> controller mapping
      middleware/   auth (JWT check), central error handler
      utils/        AppError, asyncHandler
      app.js        Express app (used by server and tests)
      server.js     connects to MongoDB and starts listening
    tests/api.test.js
  client/
    src/
      api/          Axios instance + error helper
      context/      AuthContext (login state)
      components/   Navbar, ProtectedRoute, TicketCard, TicketForm
      pages/        Login, Register, Projects, Board
```
Request flow: React -> Axios (adds JWT) -> Express route -> auth middleware -> controller -> Mongoose -> MongoDB. Any thrown error goes to the central error handler, which returns `{ success: false, message }`.

### API
| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login, returns token |
| GET | /api/auth/me | Current user |
| GET | /api/users | List users (assignee dropdown) |
| GET/POST | /api/projects | List / create projects |
| GET/DELETE | /api/projects/:id | Get / delete a project |
| GET/POST | /api/projects/:id/tickets | List (optional `?priority=`) / create tickets |
| PUT/DELETE | /api/tickets/:id | Update / delete a ticket |

## Setup and installation
Requirements: Node.js 18+ and MongoDB running locally (or a MongoDB Atlas connection string).

```bash
# 1. Backend
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
# edit .env if needed (MONGO_URI, JWT_SECRET)

# 2. Frontend
cd ../client
npm install
```

## Run the application
Open two terminals.

```bash
# Terminal 1 - API on http://localhost:5000
cd server
npm run dev

# Terminal 2 - React app on http://localhost:5173
cd client
npm run dev
```
Open http://localhost:5173, register an account, create a project, and add tickets.

## Tests
With MongoDB running:
```bash
cd server
npm test
```
27 tests cover auth (validation, duplicate email, wrong password, missing/invalid token), projects (validation, bad id, not found, access by another user), and tickets (defaults, invalid enums, assignee, priority filter, update, unassign, delete, cascade delete) plus 404 and malformed JSON handling. Tests use a separate database (`bugtrackr_test`, override with `MONGO_URI_TEST`).

### Manual test checklist
- [ ] Register with a short password -> error shown
- [ ] Register the same email twice -> "already registered"
- [ ] Login with wrong password -> error shown
- [ ] Create a project, open its board, create tickets of each priority
- [ ] Change a ticket's status -> it moves column
- [ ] Filter by priority -> only matching tickets shown
- [ ] Edit and delete a ticket; delete a project

## Known limitations
- Projects are private to their owner (no sharing or team members); the assignee list shows all registered users
- Status changes use a dropdown, not drag and drop
- No pagination, password reset, or real-time updates

## Screenshots
_Add screenshots of the login page, project list and board here._

## AI development experience (Code0)
_Fill this in honestly after you have used Code0 in VS Code. Write 3-5 real tasks, each with the four points below._

### 1. (task, e.g. reviewed the Mongoose models)
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

### 2. (task)
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**

### 3. (task)
- **What I asked Code0:**
- **How it helped:**
- **What I verified myself:**
- **Outcome:**
