import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { AuthProvider } from './context/AuthContext';
import { StafforaRoutes } from './App';
import api from './api/client';

vi.mock('./api/client', async () => {
  const actual = await vi.importActual<typeof import('./api/client')>('./api/client');
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
      interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
    },
  };
});

describe('Staffora Frontend', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  it('renders clean corporate login screen with demo shortcuts and zero images', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <StafforaRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Staffora')).toBeInTheDocument();
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(document.querySelectorAll('img')).toHaveLength(0);
  });

  it('toggles password visibility and validates empty submit', async () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <StafforaRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    const pwdInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(pwdInput.type).toBe('password');
    fireEvent.click(screen.getByLabelText('Show password'));
    expect(pwdInput.type).toBe('text');

    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText('Email address is required')).toBeInTheDocument();
  });

  it('routes ADMIN login into Admin Dashboard with real API data', async () => {
    const mockedApi = api as unknown as {
      post: ReturnType<typeof vi.fn>;
      get: ReturnType<typeof vi.fn>;
    };

    mockedApi.post.mockResolvedValueOnce({
      data: {
        data: {
          accessToken: 'jwt-access',
          refreshToken: 'jwt-refresh',
          expiresInSeconds: 1800,
          user: {
            userId: 1,
            employeeId: null,
            employeeCode: null,
            fullName: 'Nandini Rao (HR Admin)',
            email: 'admin@gmail.com',
            role: 'ADMIN',
            departmentName: 'Administration',
            designation: 'System Administrator',
          },
        },
      },
    });

    mockedApi.get.mockImplementation((url: string) => {
      if (url === '/api/notifications/unread-count') {
        return Promise.resolve({ data: { data: { count: 2 } } });
      }
      if (url === '/api/notifications') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/api/dashboard/admin') {
        return Promise.resolve({
          data: {
            data: {
              totalEmployees: 8,
              activeEmployees: 7,
              employeesOnLeave: 1,
              presentToday: 4,
              lateToday: 1,
              absentToday: 2,
              pendingLeaveRequests: 2,
              attendanceTrend: [],
              departmentCounts: [],
              recentEmployees: [],
              recentLeaveRequests: [],
              todayAttendance: [],
            },
          },
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <StafforaRoutes />
        </AuthProvider>
      </MemoryRouter>
    );

    const useButtons = screen.getAllByText('Use');
    fireEvent.click(useButtons[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(screen.getByText('HR Operations Overview')).toBeInTheDocument();
      expect(screen.getByText('Total Employees')).toBeInTheDocument();
    });
  });
});
