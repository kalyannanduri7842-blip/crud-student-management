import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api, { extractErrorMessage } from '../../api/client';
import type { AdminDashboardData, ApiEnvelope } from '../../types';
import { formatTime, getInitials } from '../../utils/format';

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<ApiEnvelope<AdminDashboardData>>('/api/dashboard/admin')
      .then((res) => setData(res.data.data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load dashboard data.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="p-4 text-muted small">Loading dashboard metrics...</div>;
  }
  if (error || !data) {
    return <div className="alert alert-danger py-2 px-3 small">{error || 'Unable to load dashboard.'}</div>;
  }

  const statCards = [
    { label: 'Total Employees', value: data.totalEmployees, tone: '#263238' },
    { label: 'Active Employees', value: data.activeEmployees, tone: '#315B43' },
    { label: 'Employees on Leave', value: data.employeesOnLeave, tone: '#D99A23' },
    { label: 'Present Today', value: data.presentToday + data.lateToday, tone: '#198754' },
    { label: 'Absent Today', value: data.absentToday, tone: '#DC3545' },
    { label: 'Pending Leave Requests', value: data.pendingLeaveRequests, tone: '#315B43' },
  ];

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">HR Operations Overview</h2>
          <div className="text-muted small">Live workforce headcount, today&apos;s attendance, and leave queue from MySQL.</div>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/employees" className="btn btn-sm btn-staffora">Manage Employees</Link>
          <Link to="/admin/leaves" className="btn btn-sm btn-staffora-outline">Review Leaves</Link>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {statCards.map((card) => (
          <div key={card.label} className="col-6 col-md-4 col-xl-2">
            <div className="staffora-stat-card h-100">
              <div className="staffora-stat-label">{card.label}</div>
              <div className="staffora-stat-value" style={{ color: card.tone }}>{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-7">
          <div className="staffora-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h6 mb-0 fw-semibold">Attendance Overview (Last 7 Days)</h3>
              <Link to="/admin/attendance" className="small text-decoration-none" style={{ color: '#315B43' }}>
                Full log
              </Link>
            </div>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={data.attendanceTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="present" name="Present" fill="#315B43" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="late" name="Late" fill="#D99A23" radius={[2, 2, 0, 0]} />
                  <Bar dataKey="absent" name="Absent" fill="#DC3545" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="staffora-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h6 mb-0 fw-semibold">Department Headcount</h3>
              <Link to="/admin/departments" className="small text-decoration-none" style={{ color: '#315B43' }}>
                Manage
              </Link>
            </div>
            <div style={{ width: '100%', height: 240 }}>
              <ResponsiveContainer>
                <BarChart data={data.departmentCounts} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
                  <YAxis type="category" dataKey="departmentName" width={125} tick={{ fontSize: 11.5, fill: '#263238' }} />
                  <Tooltip />
                  <Bar dataKey="employeeCount" name="Employees" fill="#315B43" radius={[0, 2, 2, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="staffora-card">
            <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
              <h3 className="h6 mb-0 fw-semibold">Recent Leave Requests</h3>
              <Link to="/admin/leaves" className="small text-decoration-none" style={{ color: '#315B43' }}>View all</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Dates</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLeaveRequests.length === 0 ? (
                    <tr><td colSpan={4} className="text-center text-muted small py-3">No leave requests found.</td></tr>
                  ) : (
                    data.recentLeaveRequests.map((lr) => (
                      <tr key={lr.id}>
                        <td>
                          <div className="fw-medium">{lr.employeeName}</div>
                          <div className="text-muted small">{lr.departmentName}</div>
                        </td>
                        <td>{lr.leaveTypeName}</td>
                        <td className="small">{lr.startDate} to {lr.endDate} ({lr.totalDays}d)</td>
                        <td>
                          <span className={`status-badge ${
                            lr.status === 'APPROVED' ? 'status-success'
                              : lr.status === 'PENDING' ? 'status-warning'
                              : lr.status === 'REJECTED' ? 'status-danger' : 'status-neutral'
                          }`}>
                            {lr.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="staffora-card">
            <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
              <h3 className="h6 mb-0 fw-semibold">Recent Employee Registrations</h3>
              <Link to="/admin/employees" className="small text-decoration-none" style={{ color: '#315B43' }}>Directory</Link>
            </div>
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Department</th>
                    <th>Joined</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentEmployees.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className="staffora-initials">{getInitials(emp.fullName)}</span>
                          <div>
                            <div className="fw-medium">{emp.fullName}</div>
                            <div className="text-muted small">{emp.employeeCode}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div>{emp.departmentName}</div>
                        <div className="text-muted small">{emp.designation}</div>
                      </td>
                      <td className="small">{emp.joiningDate}</td>
                      <td>
                        <span className={`status-badge ${
                          emp.employmentStatus === 'ACTIVE' ? 'status-success'
                            : emp.employmentStatus === 'ON_LEAVE' ? 'status-warning' : 'status-danger'
                        }`}>
                          {emp.employmentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div className="staffora-card">
        <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
          <h3 className="h6 mb-0 fw-semibold">Today&apos;s Attendance Summary</h3>
          <span className="text-muted small">Checked in: {data.todayAttendance.length} · Late: {data.lateToday} · Absent: {data.absentToday}</span>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.todayAttendance.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted small py-3">No attendance logged yet today.</td></tr>
              ) : (
                data.todayAttendance.map((att) => (
                  <tr key={att.id}>
                    <td className="small fw-medium">{att.employeeCode}</td>
                    <td>{att.employeeName}</td>
                    <td className="small text-muted">{att.departmentName}</td>
                    <td className="small">{formatTime(att.checkInTime)}</td>
                    <td className="small">{formatTime(att.checkOutTime)}</td>
                    <td>
                      <span className={`status-badge ${
                        att.status === 'PRESENT' ? 'status-success'
                          : att.status === 'LATE' ? 'status-warning' : 'status-neutral'
                      }`}>
                        {att.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
