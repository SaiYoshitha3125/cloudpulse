# CloudPulse – DevOps Incident Management & Service Monitoring Platform

## 1. Project Name & Description
**CloudPulse** is a full-stack MERN SaaS web application built for DevOps engineers, SREs, and platform administrators to monitor application services, report technical incidents, assign engineers, track resolution progress through a persistent activity timeline, and analyze incident trends via dynamic database-driven charts.

Designed with a **Bauhaus Warm Paper & Charcoal Ink** aesthetic (`#F4F1EA`, `#FAF8F4`, `#1A1918`, `#D6D0C4`), CloudPulse pairs an interactive concept-sheet landing page with a high-contrast operational dashboard.

---

## 2. Features & Functionality
- **Interactive Concept-Sheet Home Page (`/`)**: Live microservice skyline simulator with `Nominal`, `Traffic Spike`, and `Incident Active` states, `SYSTEM LOAD` gauge, and architectural spec grids.
- **Authentication & Role-Based Access Control (RBAC)**: JWT authentication with HTTP-only cookies and Bearer token support, `bcryptjs` password hashing, and strict backend authorization for `admin` and `engineer` roles.
- **Dynamic Analytics Dashboard (`/dashboard`)**:
  - Real-time MongoDB aggregations for Total, Critical, Open, and Resolved incidents plus Operational, Degraded, and Down services.
  - Interactive Recharts visualizations (severity bar chart and incident trends line chart with `7d`, `14d`, `30d`, and `All` range filters).
  - Interactive `Recent incidents` list paired with a live `Incident details` preview card, monthly calendar, and `Service timeline`.
- **Incident Management (`/incidents`, `/incidents/:id`)**:
  - Full CRUD, search by title, multi-filter backend queries (severity, status, service), sorting, and pagination.
  - Workflow lifecycle (`Open → Investigating → Resolved`) with automatic `resolvedAt` timestamp tracking.
  - Chronological **Activity Timeline** and **Team Discussion** comments.
- **Service Registry (`/services`)**: Manage services across `production`, `staging`, and `development` environments with `operational`, `degraded`, and `down` health indicators and referential integrity checks before deletion.
- **Team & Role Management (`/team`)**: View team members, active/total assigned incident counts, assigned incident drawers, and admin-only role management.
- **In-App Notifications**: Persistent MongoDB notifications for assignments, severity changes, resolutions, and comments with unread indicators.

---

## 3. Technologies Used
- **Frontend**: React 18, Vite, JavaScript (ES6+), Tailwind CSS v4, React Router DOM, Axios, Recharts, Lucide React, React Hot Toast
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cookie-parser`, `dotenv`, `cors`
- **Testing**: Jest, Supertest

---

## 4. Application Architecture

```mermaid
flowchart LR
  Client["React + Vite Client (Tailwind + Recharts)"] -->|Axios + JWT/Cookie| API["Express REST API (/api/*)"]
  API -->|Validation & RBAC Middleware| Controllers["Controllers (Auth, Incidents, Services, Team, Dashboard, Notifications)"]
  Controllers -->|Mongoose ODM| DB[("MongoDB")]
```

### Folder Structure
```text
cloudpulse/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # common/, dashboard/, incidents/, layout/, services/
│   │   ├── context/        # AuthContext
│   │   ├── hooks/          # useAuth
│   │   ├── pages/          # Landing, Login, Register, Dashboard, Incidents, IncidentDetails, Services, Team, Settings, NotFound
│   │   ├── routes/         # ProtectedRoute
│   │   ├── services/       # Axios API modules
│   │   └── utils/          # Formatters
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── controllers/    # Route business logic
│   │   ├── middleware/     # JWT protect, authorize(roles), validateRequest
│   │   ├── models/         # User, Service, Incident, Comment, Activity, Notification
│   │   ├── routes/         # Express routers
│   │   ├── utils/          # apiResponse, notificationHelper, seed
│   │   └── validators/     # express-validator schemas
│   └── tests/              # Jest + Supertest integration tests
├── screenshots/            # Application screenshots
└── README.md
```

---

## 5. Setup & Installation Instructions

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally on `127.0.0.1:27017` (or a MongoDB Atlas connection string)

### Installation
```bash
# 1. Install backend dependencies
cd cloudpulse/server
npm install

# 2. Install frontend dependencies
cd ../client
npm install
```

### Environment Variables
Create `server/.env` (see `server/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/cloudpulse
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Create `client/.env` (see `client/.env.example`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 6. Instructions to Run the Application

1. **Seed Demo Data (Optional)**:
   ```bash
   cd cloudpulse/server
   npm run seed
   ```
   Demo accounts created:
   - **Admin**: `admin@cloudpulse.io` / `password123`
   - **Engineer**: `marcus@cloudpulse.io` / `password123`

2. **Start the Backend Server**:
   ```bash
   cd cloudpulse/server
   npm run dev
   ```

3. **Start the Frontend Dev Server** (in a separate terminal):
   ```bash
   cd cloudpulse/client
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. **Run Automated Backend Tests**:
   ```bash
   cd cloudpulse/server
   npm test
   ```

---

## 7. Screenshots & Demonstration

### Dashboard (Bauhaus Warm Paper & Charcoal Ink UI)
![CloudPulse Dashboard](screenshots/dashboard-bauhaus.png)

---

## 8. AI Development Experience (Code0)

During the development of CloudPulse, **Code0** was used as an AI pair-programming assistant in VS Code across key engineering stages, with every generated output independently reviewed, edited, and verified through automated tests and live browser checks.

### Specific Tasks Assisted by Code0

1. **Mongoose Database Schema & Index Design**
   - **Task**: Designing the normalized schemas for `User`, `Service`, `Incident`, `Comment`, `Activity`, and `Notification`.
   - **How Code0 Helped**: Generated initial Mongoose schema definitions with enum constraints, `timestamps`, and compound indexes on frequently queried fields (`status`, `severity`, `service`, `createdAt`).
   - **Verification & Changes**: Verified password hashing hooks (`bcryptjs`) and `select: false` on `User.password`, and added application-level referential integrity checks before deleting services referenced by incidents.

2. **Express REST API & Role-Based Access Control (RBAC)**
   - **Task**: Implementing protected endpoints for incidents, services, team management, and dashboard aggregations.
   - **How Code0 Helped**: Scaffolded controller skeletons, `express-validator` schemas, and `protect` / `authorize('admin')` middleware.
   - **Verification & Changes**: Enforced `role: 'engineer'` on public registration to prevent privilege escalation and verified `resolvedAt` timestamp lifecycle rules (`Open → Investigating → Resolved` and reopening) via Supertest.

3. **React Bauhaus UI & Recharts Dashboard**
   - **Task**: Building the interactive Concept-Sheet landing page, floating charcoal sidebar, pill search header, and Recharts analytics dashboard.
   - **How Code0 Helped**: Accelerated component scaffolding for reusable `Card`, `Badge`, `Modal`, `Table`, and responsive Recharts containers.
   - **Verification & Changes**: Refined chart styling and responsive grids, then verified `vite build` and live browser rendering across desktop and narrow viewports.

4. **Jest + Supertest Integration Testing & Debugging**
   - **Task**: Writing automated backend integration tests covering auth, RBAC, incident workflows, service referential integrity, and dashboard aggregations.
   - **How Code0 Helped**: Generated structured test suites (`auth.test.js`, `service.test.js`, `incident.test.js`, `dashboard.test.js`) using an isolated test database.
   - **Verification & Changes**: Ran `npm test` against local MongoDB and verified all 4 suites (13 tests) pass cleanly without open handles.
