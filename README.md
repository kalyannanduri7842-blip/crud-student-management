# Staffora — Enterprise Employee Management System

Staffora is a full-stack corporate Human Resources & Employee Management System built with **React 18, TypeScript, Vite, Bootstrap 5, Java 17, Spring Boot 3.4, Spring Security JWT, Flyway, and MySQL 8**.

## Folder Structure
```text
├── backend/                  # Spring Boot 3.4 REST API, JWT Security, Flyway, JPA
├── frontend/                 # React + TypeScript + Vite + Bootstrap 5 UI
├── database/                 # Reference SQL schema notes
├── docs/                     # Architecture documentation
├── scripts/                  # Helper verification scripts
├── Dockerfile                # Multi-stage Docker production container
├── docker-compose.yml        # MySQL 8 + Spring Boot + Frontend stack
├── render.yaml               # Render Free Tier Docker Blueprint
├── .env.example              # Environment configuration template
├── setup.bat                 # Windows 11 CMD full dependency/build check
├── start.bat                 # Windows 11 CMD launcher (8080 + 5173)
├── stop.bat                  # Stop Staffora backend/frontend processes
└── status.bat                # Check running port status
```

## Demo Credentials (Seeded via BCrypt)
- **Admin:** `admin@gmail.com` / `Admin@123`
- **Employee:** `employee@gmail.com` / `Employee@123`

> **Changing Demo Credentials Before Public Deployment:** Set `STAFFORA_ADMIN_EMAIL`, `STAFFORA_ADMIN_PASSWORD`, `STAFFORA_EMPLOYEE_EMAIL`, `STAFFORA_EMPLOYEE_PASSWORD`, `STAFFORA_SEED_DEMO=false`, and a strong `JWT_SECRET` via environment variables (or update your password directly inside the Settings / Profile screen).

## Windows 11 CMD Execution
1. Copy `.env.example` to `.env` and set your MySQL password (`DB_PASSWORD`) or keep `SPRING_PROFILES_ACTIVE=local` for instant embedded MySQL-compatible storage.
2. Run `setup.bat` to verify Java, Node, Maven, install packages, run tests, and build artifacts.
3. Run `start.bat` to start Backend (`http://localhost:8080`), Frontend (`http://localhost:5173`), and Swagger (`http://localhost:8080/swagger-ui/index.html`).
4. Run `status.bat` or `stop.bat` to check or stop processes cleanly.

## Key REST APIs
- **Auth:** `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/refresh`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET /api/auth/me`
- **Employees:** `GET /api/employees`, `GET /api/employees/{id}`, `POST /api/employees`, `PUT /api/employees/{id}`, `DELETE /api/employees/{id}`, `GET /api/employees/me`, `PUT /api/employees/me`
- **Departments:** `GET /api/departments`, `POST /api/departments`, `PUT /api/departments/{id}`, `PATCH /api/departments/{id}/status`, `DELETE /api/departments/{id}`
- **Attendance:** `POST /api/attendance/check-in`, `POST /api/attendance/check-out`, `GET /api/attendance/my`, `GET /api/attendance/all`, `GET /api/attendance/report`
- **Leaves:** `POST /api/leaves`, `GET /api/leaves/my`, `GET /api/leaves/all`, `GET /api/leaves/balances/my`, `GET /api/leaves/balances/all`, `PUT /api/leaves/{id}/approve`, `PUT /api/leaves/{id}/reject`, `PUT /api/leaves/{id}/cancel`
- **Notifications:** `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`
- **Dashboard & Reports:** `GET /api/dashboard/admin`, `GET /api/dashboard/employee`, `GET /api/reports/monthly-attendance`, `GET /api/reports/departments`, `GET /api/reports/leave-summary`
