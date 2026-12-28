import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppShell from './components/AppShell';
import { AuthProvider, useAuth } from './context/AuthContext';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import LoginPage from './pages/LoginPage';
import NotificationsPage from './pages/NotificationsPage';
import AdminAttendancePage from './pages/admin/AdminAttendancePage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminDepartmentsPage from './pages/admin/AdminDepartmentsPage';
import AdminEmployeesPage from './pages/admin/AdminEmployeesPage';
import AdminLeavePage from './pages/admin/AdminLeavePage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import EmployeeApplyLeavePage from './pages/employee/EmployeeApplyLeavePage';
import EmployeeAttendancePage from './pages/employee/EmployeeAttendancePage';
import EmployeeDashboardPage from './pages/employee/EmployeeDashboardPage';
import EmployeeLeaveRequestsPage from './pages/employee/EmployeeLeaveRequestsPage';
import EmployeeProfilePage from './pages/employee/EmployeeProfilePage';
import type { Role } from './types';

function RoleGuard({ requiredRole }: { requiredRole: Role }) {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== requiredRole) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/employee'} replace />;
  }
  return <AppShell />;
}

function HomeRedirect() {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/employee'} replace />;
}

export function StafforaRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/admin" element={<RoleGuard requiredRole="ADMIN" />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="employees" element={<AdminEmployeesPage />} />
        <Route path="departments" element={<AdminDepartmentsPage />} />
        <Route path="attendance" element={<AdminAttendancePage />} />
        <Route path="leaves" element={<AdminLeavePage />} />
        <Route path="reports" element={<AdminReportsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="/employee" element={<RoleGuard requiredRole="EMPLOYEE" />}>
        <Route index element={<EmployeeDashboardPage />} />
        <Route path="profile" element={<EmployeeProfilePage />} />
        <Route path="attendance" element={<EmployeeAttendancePage />} />
        <Route path="apply-leave" element={<EmployeeApplyLeavePage />} />
        <Route path="leaves" element={<EmployeeLeaveRequestsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      <Route path="*" element={<HomeRedirect />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StafforaRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
