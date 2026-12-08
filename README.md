# TaskFlow — Employee Task Management System

A responsive SaaS dashboard built with **React.js**, **Vite**, **JavaScript**, **CSS3**, **Context API**, **Recharts**, and **LocalStorage** for managing employees, tasks, role-based workflows, and analytics.

## Features

- **Frontend-Only Demo Authentication & RBAC**:
  - Sign In with **Login As** (`Admin` / `Employee`) role verification, Remember Me persistence, and Sign Up with Web Crypto API SHA-256 demo hashing.
  - Protected routes and role-scoped data access for Admin and Employee accounts.
- **Admin Workspace**:
  - Create, assign, edit, delete, search, and filter tasks across statuses (`New`, `Accepted`, `Completed`, `Failed`).
  - Manage the Employee Directory (add, edit, search, duplicate email validation, and safe employee deletion with task reassignment).
  - View Reports & Analytics with interactive Recharts visualizations (Pie Chart, Bar Chart), KPI cards, completion rate overview, and date/employee/status filters.
- **Employee Workspace**:
  - Dedicated Employee Dashboard overview (welcome summary, task statistics, completion progress, and recent activity).
  - Dedicated **My Tasks** page showing only tasks assigned to the logged-in employee with status transitions (`Accept Task`, `Complete`, `Failed`).
- **Toast Notifications & LocalStorage Persistence**:
  - Real-time feedback notifications and automatic persistence across browser refreshes.

> **Note:** Authentication is a frontend-only demonstration using browser `localStorage` and client-side hashing and is not intended for production security.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run lint` — Run Oxlint checks
- `npm run build` — Build the production bundle into `dist/`
