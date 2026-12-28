import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, EmployeeDashboardData } from '../../types';
import { formatDateTime, formatTime, getInitials } from '../../utils/format';

export default function EmployeeDashboardPage() {
  const [data, setData] = useState<EmployeeDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiEnvelope<EmployeeDashboardData>>('/api/dashboard/employee');
      setData(res.data.data);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to load dashboard.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleAttendanceAction = async (type: 'check-in' | 'check-out') => {
    setActionBusy(true);
    setAlertMsg(null);
    try {
      const res = await api.post<ApiEnvelope<unknown>>(`/api/attendance/${type}`, {});
      setAlertMsg({ type: 'success', text: res.data.message });
      await load();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Attendance update failed.') });
    } finally {
      setActionBusy(false);
    }
  };

  if (loading) {
    return <div className="p-4 text-muted small">Loading employee workspace...</div>;
  }
  if (!data) {
    return <div className="alert alert-danger py-2 px-3 small">Unable to load employee dashboard.</div>;
  }

  const { profile, todayAttendance } = data;
  const canCheckIn = !todayAttendance;
  const canCheckOut = Boolean(todayAttendance && !todayAttendance.checkOutTime);

  return (
    <div>
      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      <div className="staffora-card p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-3">
          <span className="staffora-initials" style={{ width: 44, height: 44, fontSize: 15 }}>
            {getInitials(profile.fullName)}
          </span>
          <div>
            <h2 className="h5 mb-0 fw-semibold">Welcome, {profile.fullName}</h2>
            <div className="text-muted small">
              {profile.employeeCode} · {profile.departmentName} · {profile.designation}
            </div>
          </div>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="small text-muted me-2">
            <Clock size={14} className="me-1" />
            Today:{' '}
            {todayAttendance ? (
              <strong>
                {todayAttendance.status} (In: {formatTime(todayAttendance.checkInTime)}
                {todayAttendance.checkOutTime ? `, Out: ${formatTime(todayAttendance.checkOutTime)}` : ''})
              </strong>
            ) : (
              <strong>Not Checked In</strong>
            )}
          </div>
          <button
            type="button"
            disabled={!canCheckIn || actionBusy}
            className="btn btn-sm btn-staffora"
            onClick={() => handleAttendanceAction('check-in')}
          >
            Check In
          </button>
          <button
            type="button"
            disabled={!canCheckOut || actionBusy}
            className="btn btn-sm btn-staffora-outline"
            onClick={() => handleAttendanceAction('check-out')}
          >
            Check Out
          </button>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="staffora-stat-card">
            <div className="staffora-stat-label">Month Present Days</div>
            <div className="staffora-stat-value" style={{ color: '#315B43' }}>{data.monthPresentDays}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staffora-stat-card">
            <div className="staffora-stat-label">Month Late Arrivals</div>
            <div className="staffora-stat-value" style={{ color: '#D99A23' }}>{data.monthLateDays}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staffora-stat-card">
            <div className="staffora-stat-label">Month Working Hours</div>
            <div className="staffora-stat-value">{Number(data.monthWorkingHours || 0).toFixed(1)}h</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="staffora-stat-card">
            <div className="staffora-stat-label">Pending Leave Requests</div>
            <div className="staffora-stat-value" style={{ color: '#315B43' }}>{data.pendingLeaveCount}</div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-lg-5">
          <div className="staffora-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h6 mb-0 fw-semibold">Available Leave Balance</h3>
              <Link to="/employee/apply-leave" className="small text-decoration-none" style={{ color: '#315B43' }}>
                Apply Leave
              </Link>
            </div>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Leave Type</th>
                    <th>Allocated</th>
                    <th>Used</th>
                    <th>Remaining</th>
                  </tr>
                </thead>
                <tbody>
                  {data.leaveBalances.map((b) => (
                    <tr key={b.id}>
                      <td className="fw-medium">{b.leaveTypeName}</td>
                      <td>{b.allocatedDays}</td>
                      <td className="text-muted">{b.usedDays}</td>
                      <td className="fw-bold" style={{ color: '#315B43' }}>{b.remainingDays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="staffora-card p-3 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h3 className="h6 mb-0 fw-semibold">Recent Notifications</h3>
              <Link to="/employee/notifications" className="small text-decoration-none" style={{ color: '#315B43' }}>
                View all
              </Link>
            </div>
            {data.recentNotifications.length === 0 ? (
              <div className="text-muted small py-3">No recent notifications.</div>
            ) : (
              <div className="list-group list-group-flush">
                {data.recentNotifications.map((n) => (
                  <div key={n.id} className="list-group-item px-0 py-2">
                    <div className="d-flex justify-content-between align-items-center">
                      <span className="fw-semibold small">{n.title}</span>
                      <span className="text-muted" style={{ fontSize: '11px' }}>{formatDateTime(n.createdAt)}</span>
                    </div>
                    <div className="text-muted small">{n.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="staffora-card">
        <div className="px-3 py-2 border-bottom d-flex justify-content-between align-items-center">
          <h3 className="h6 mb-0 fw-semibold">Recent Leave Requests</h3>
          <Link to="/employee/leaves" className="small text-decoration-none" style={{ color: '#315B43' }}>
            All requests
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Dates</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.recentLeaveRequests.length === 0 ? (
                <tr><td colSpan={5} className="text-center text-muted small py-3">No leave requests submitted yet.</td></tr>
              ) : (
                data.recentLeaveRequests.map((lr) => (
                  <tr key={lr.id}>
                    <td className="fw-medium">{lr.leaveTypeName}</td>
                    <td className="small">{lr.startDate} to {lr.endDate}</td>
                    <td className="small">{lr.totalDays}</td>
                    <td className="small">{lr.reason}</td>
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
  );
}
