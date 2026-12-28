# Staffora — Architecture & Database Design

## Database Schema (10 Normalized Tables)
1. `users` — Authentication identities (`ADMIN`, `EMPLOYEE`), BCrypt hashes, active flag, login timestamps.
2. `departments` — Corporate units (`IT`, `HR`, `FIN`, `MKT`, `SLS`, `OPS`), codes, managers, active flag.
3. `employees` — Auto-generated `EMP-YYYY-NNNN` codes, foreign keys to `users(id)` and `departments(id)`, compensation, joining date, employment status.
4. `attendance` — Daily check-in/check-out records with `UNIQUE(employee_id, attendance_date)` and backend-computed `working_hours` (`DECIMAL(5,2)`).
5. `leave_types` — Configured leave categories (`Casual Leave`, `Sick Leave`, `Earned Leave`, `Personal Leave`).
6. `leave_balances` — Per-employee annual quotas (`allocated_days`, `used_days`, `remaining_days`).
7. `leave_requests` — Leave submissions with date overlap protection, approval/rejection status, reviewer audit trail.
8. `notifications` — Persistent user-owned alerts for leave updates, late check-ins, onboarding, and announcements.
9. `password_reset_tokens` — Expiring password recovery tokens.
10. `audit_logs` — Compliance log of administrative actions, logins, and decisions.

## Role-Based Security Model
- **Stateless JWT** (`HS512` signed access + refresh tokens via `JwtService`)
- **Two Roles Strictly Enforced on Backend (`@PreAuthorize("hasRole('ADMIN')")` + `SecurityConfig`)**:
  - `ADMIN`: Manages employees, departments, all attendance records, leave approvals/rejections, reports, announcements, and audit trail.
  - `EMPLOYEE`: Self-service check-in/check-out, own attendance history, personal profile updates, leave applications, and personal notifications.
