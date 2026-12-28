import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CalendarPlus,
  CheckCheck,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  User,
  Users,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { ApiEnvelope, NotificationItem } from '../types';
import { formatDateTime, getInitials } from '../utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  end?: boolean;
}

const PAGE_LABELS: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/employees': 'Employees',
  '/admin/departments': 'Departments',
  '/admin/attendance': 'Attendance',
  '/admin/leaves': 'Leave Management',
  '/admin/reports': 'Reports',
  '/admin/settings': 'Settings',
  '/admin/notifications': 'Notifications',
  '/employee': 'Dashboard',
  '/employee/profile': 'My Profile',
  '/employee/attendance': 'Attendance',
  '/employee/apply-leave': 'Apply Leave',
  '/employee/leaves': 'My Leave Requests',
  '/employee/notifications': 'Notifications',
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const isAdmin = user?.role === 'ADMIN';

  const navItems: NavItem[] = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: <LayoutDashboard size={16} />, end: true },
        { to: '/admin/employees', label: 'Employees', icon: <Users size={16} /> },
        { to: '/admin/departments', label: 'Departments', icon: <Building2 size={16} /> },
        { to: '/admin/attendance', label: 'Attendance', icon: <Clock size={16} /> },
        { to: '/admin/leaves', label: 'Leave Management', icon: <CalendarCheck size={16} /> },
        { to: '/admin/reports', label: 'Reports', icon: <BarChart3 size={16} /> },
        { to: '/admin/settings', label: 'Settings', icon: <Settings size={16} /> },
      ]
    : [
        { to: '/employee', label: 'Dashboard', icon: <LayoutDashboard size={16} />, end: true },
        { to: '/employee/profile', label: 'My Profile', icon: <User size={16} /> },
        { to: '/employee/attendance', label: 'Attendance', icon: <Clock size={16} /> },
        { to: '/employee/apply-leave', label: 'Apply Leave', icon: <CalendarPlus size={16} /> },
        { to: '/employee/leaves', label: 'My Leave Requests', icon: <FileText size={16} /> },
        { to: '/employee/notifications', label: 'Notifications', icon: <Bell size={16} /> },
      ];

  const loadNotifications = async () => {
    try {
      const [countRes, listRes] = await Promise.all([
        api.get<ApiEnvelope<{ count: number }>>('/api/notifications/unread-count'),
        api.get<ApiEnvelope<NotificationItem[]>>('/api/notifications'),
      ]);
      setUnreadCount(countRes.data.data.count || 0);
      setNotifications(listRes.data.data || []);
    } catch {
      // Ignore transient poll errors
    }
  };

  useEffect(() => {
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 30000);
    return () => window.clearInterval(timer);
  }, [location.pathname]);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/api/notifications/read-all');
      await loadNotifications();
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    try {
      if (!item.read) {
        await api.patch(`/api/notifications/${item.id}/read`);
      }
      setShowDropdown(false);
      await loadNotifications();
      if (item.targetRoute) {
        navigate(item.targetRoute);
      }
    } catch {
      setShowDropdown(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentPageLabel = PAGE_LABELS[location.pathname] || 'Workspace';

  return (
    <div className="staffora-shell">
      {mobileOpen && (
        <div
          className="d-lg-none position-fixed top-0 start-0 w-100 h-100"
          style={{ backgroundColor: 'rgba(0,0,0,0.25)', zIndex: 1035 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`staffora-sidebar ${collapsed ? 'staffora-sidebar-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="staffora-brand">
          <div className="d-flex align-items-center gap-2 overflow-hidden">
            <span className="staffora-brand-mark">S</span>
            {!collapsed && (
              <div className="lh-sm">
                <div className="fw-bold" style={{ fontSize: '15px', color: '#263238' }}>Staffora</div>
                <div style={{ fontSize: '11px', color: '#6B7280' }}>Enterprise HRMS</div>
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-link text-secondary p-0 d-none d-lg-inline-flex"
            aria-label="Toggle sidebar"
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        </div>

        <nav className="py-3 flex-grow-1" aria-label="Sidebar navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `staffora-nav-link ${isActive ? 'active' : ''}`}
              title={item.label}
            >
              {item.icon}
              {!collapsed && <span className="text-truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-2 border-top" style={{ borderColor: '#E5E7EB' }}>
          <button
            type="button"
            onClick={handleLogout}
            className="staffora-nav-link w-100 text-start text-danger"
            title="Logout"
          >
            <LogOut size={16} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      <div className="staffora-main">
        <header className="staffora-topbar">
          <div className="d-flex align-items-center gap-3">
            <button
              type="button"
              className="btn btn-sm btn-staffora-outline d-lg-none"
              aria-label="Open menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              <Menu size={16} />
            </button>
            <div>
              <div className="text-muted" style={{ fontSize: '11.5px' }}>
                Staffora / {isAdmin ? 'Admin Portal' : 'Employee Portal'} / {currentPageLabel}
              </div>
              <div className="fw-semibold" style={{ fontSize: '15px', color: '#263238' }}>
                {currentPageLabel}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-3 position-relative">
            <div className="position-relative">
              <button
                type="button"
                className="btn btn-sm btn-staffora-outline position-relative d-inline-flex align-items-center gap-1"
                aria-label="Notifications"
                onClick={() => setShowDropdown((v) => !v)}
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span
                    className="badge rounded-pill"
                    style={{ backgroundColor: '#DC3545', color: '#FFFFFF', fontSize: '10px' }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {showDropdown && (
                <div
                  className="staffora-card position-absolute end-0 mt-2 p-0 bg-white shadow-sm"
                  style={{ width: '320px', zIndex: 1050 }}
                >
                  <div className="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                    <span className="fw-semibold" style={{ fontSize: '13px' }}>Notifications</span>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none"
                      style={{ color: '#315B43', fontSize: '12px' }}
                      onClick={handleMarkAllRead}
                    >
                      <CheckCheck size={13} className="me-1" />
                      Mark all read
                    </button>
                  </div>
                  <div style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div className="p-3 text-center text-muted small">No notifications available.</div>
                    ) : (
                      notifications.slice(0, 6).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => handleNotificationClick(n)}
                          className="w-100 text-start btn btn-link text-decoration-none px-3 py-2 border-bottom rounded-0"
                          style={{
                            backgroundColor: n.read ? '#FFFFFF' : '#F4F8F5',
                            color: '#263238',
                          }}
                        >
                          <div className="d-flex justify-content-between align-items-start gap-2">
                            <span className="fw-semibold" style={{ fontSize: '12.5px' }}>{n.title}</span>
                            {!n.read && (
                              <span
                                className="rounded-circle d-inline-block mt-1"
                                style={{ width: '7px', height: '7px', backgroundColor: '#315B43', flexShrink: 0 }}
                              />
                            )}
                          </div>
                          <div className="text-muted text-truncate" style={{ fontSize: '12px' }}>{n.message}</div>
                          <div className="text-muted mt-1" style={{ fontSize: '11px' }}>{formatDateTime(n.createdAt)}</div>
                        </button>
                      ))
                    )}
                  </div>
                  <div className="p-2 text-center border-top">
                    <button
                      type="button"
                      className="btn btn-link btn-sm text-decoration-none p-0"
                      style={{ color: '#315B43', fontSize: '12.5px' }}
                      onClick={() => {
                        setShowDropdown(false);
                        navigate(isAdmin ? '/admin/notifications' : '/employee/notifications');
                      }}
                    >
                      View all notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="d-flex align-items-center gap-2 border-start ps-3" style={{ borderColor: '#E5E7EB' }}>
              <span className="staffora-initials">{getInitials(user?.fullName)}</span>
              <div className="d-none d-md-block lh-sm">
                <div className="fw-semibold" style={{ fontSize: '13px' }}>{user?.fullName}</div>
                <div className="text-muted" style={{ fontSize: '11px' }}>
                  {user?.role} · {user?.departmentName}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="staffora-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
