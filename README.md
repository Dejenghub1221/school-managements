# School Management System (React + Node.js MVC)

A full-stack School Management System built with a clean, feature-driven Model-View-Controller (MVC) architecture, React 18 frontend, Node.js Express backend, and PostgreSQL database.

## Architecture Overview

```
school-management/
├── client/                     # Frontend (React 18, Vite) - View Layer
│   └── src/
│       ├── api/                # HTTP client & domain API endpoints
│       ├── components/         # Shared UI components (common, layout, forms)
│       ├── config/             # Canonical application configs (entities.js)
│       ├── context/            # Global React contexts (Auth, Lang, Settings)
│       ├── features/           # Domain-driven features (students, fees)
│       ├── hooks/              # Custom React hooks (useAuth, useFetch, etc.)
│       ├── i18n/               # Localization strings & translation dictionaries
│       ├── pages/              # Route screens
│       ├── routes/             # AppRoutes & ProtectedRoute role-based guards
│       ├── styles/             # Application styles
│       ├── App.jsx             # Main application shell
│       └── main.jsx            # Entry point & error boundary
├── server/                     # Backend (Node.js, Express, PostgreSQL)
│   ├── src/
│   │   ├── config/             # DB connection pool and env configuration
│   │   ├── controllers/        # Request/Response handlers
│   │   ├── db/                 # SQL schemas, migrations, seeds
│   │   ├── middleware/         # Auth JWT, Role permissions, Validate, RateLimiter
│   │   ├── models/             # Data access layer (PostgreSQL queries)
│   │   ├── routes/             # URL routers (/api and /api/v1)
│   │   ├── services/           # Core business logic layer
│   │   ├── utils/              # Logger, AppError, helpers
│   │   ├── app.js              # Express app setup (testable, no listen)
│   │   ├── server.js           # Server runner (runs migrations & listens)
│   │   └── index.js            # Backward compatibility entrypoint
│   ├── scripts/                # Administrative utilities
│   └── tests/                  # Backend unit and integration tests
├── docs/                       # Architecture & deployment documentation
├── tests/                      # Automated smoke & contract tests
└── .github/workflows/          # CI/CD pipelines (lint, test, build)
```

## Running the Application

### 1. Development Mode
```bash
# Start backend server
cd server && npm install && npm run dev     # http://localhost:4000

# Start frontend dev server
cd client && npm install && npm run dev     # http://localhost:5173
```

### 2. Run Automated Tests
```bash
npm test
```

### 3. Production Build
```bash
npm run build
npm start
```

## Demo Credentials
| Role | Username | Password |
|---|---|---|
| Administrator | `admin` | `school123` |
| Teacher | `teacher` | `school123` |
| Student | `student` | `school123` |
| Parent | `parent` | `school123` |
