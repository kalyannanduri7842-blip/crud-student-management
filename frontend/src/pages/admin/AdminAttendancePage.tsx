import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, AttendanceRecord, Department } from '../../types';
import { formatTime } from '../../utils/format';

interface AttendanceSummary {
  date: string;
  totalEmployees: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  averageWorkingHours: number;
}

export default function AdminAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [date, setDate] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = {};
      if (date) params.date = date;
      if (departmentId) params.departmentId = departmentId;
      if (status) params.status = status;
      if (q.trim()) params.q = q.trim();

      const [recRes, sumRes] = await Promise.all([
        api.get<ApiEnvelope<AttendanceRecord[]>>('/api/attendance/all', { params }),
        api.get<ApiEnvelope<AttendanceSummary>>('/api/attendance/report', { params: date ? { date } : {} }),
      ]);
      setRecords(recRes.data.data || []);
      setSummary(sumRes.data.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load attendance records.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get<ApiEnvelope<Department[]>>('/api/departments').then((r) => setDepartments(r.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [date, departmentId, status]);

  return (
    <div>
      <div className="mb-3">
        <h2 className="h5 mb-0 fw-semibold">Attendance Monitoring</h2>
        <div className="text-muted small">Track daily check-ins, check-outs, late arrivals, absences, and total working hours.</div>
      </div>

      {summary && (
        <div className="row g-3 mb-3">
          <div className="col-6 col-md-3">
            <div className="staffora-stat-card">
              <div className="staffora-stat-label">Active Workforce ({summary.date})</div>
              <div className="staffora-stat-value">{summary.totalEmployees}</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="staffora-stat-card">
              <div className="staffora-stat-label">Present On Time</div>
              <div className="staffora-stat-value" style={{ color: '#198754' }}>{summary.presentCount}</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="staffora-stat-card">
              <div className="staffora-stat-label">Late Arrivals</div>
              <div className="staffora-stat-value" style={{ color: '#D99A23' }}>{summary.lateCount}</div>
            </div>
          </div>
          <div className="col-6 col-md-3">
            <div className="staffora-stat-card">
              <div className="staffora-stat-label">Absent</div>
              <div className="staffora-stat-value" style={{ color: '#DC3545' }}>{summary.absentCount}</div>
            </div>
          </div>
        </div>
      )}

      <div className="staffora-card p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small fw-medium mb-1">Filter by Date</label>
            <input type="date" className="form-control form-control-sm" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-medium mb-1">Department</label>
            <select className="form-select form-select-sm" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">Status</label>
            <select className="form-select form-select-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="PRESENT">PRESENT</option>
              <option value="LATE">LATE</option>
              <option value="HALF_DAY">HALF_DAY</option>
              <option value="ABSENT">ABSENT</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-medium mb-1">Search Employee</label>
            <div className="input-group input-group-sm">
              <input
                type="text"
                className="form-control"
                placeholder="Name or Employee ID..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && load()}
              />
              <button type="button" className="btn btn-staffora-outline" onClick={load}>
                <Search size={14} />
              </button>
              {date && (
                <button type="button" className="btn btn-staffora-outline" onClick={() => setDate('')}>
                  All Dates
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

      <div className="staffora-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Employee ID</th>
                <th>Employee</th>
                <th>Department</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Working Hours</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center text-muted small py-4">Loading attendance records...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-muted small py-4">No attendance records match the selected filters.</td></tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec.id}>
                    <td className="small fw-medium">{rec.attendanceDate}</td>
                    <td className="small">{rec.employeeCode}</td>
                    <td>
                      <div className="fw-medium">{rec.employeeName}</div>
                      <div className="text-muted small">{rec.designation}</div>
                    </td>
                    <td className="small">{rec.departmentName}</td>
                    <td className="small">{formatTime(rec.checkInTime)}</td>
                    <td className="small">{formatTime(rec.checkOutTime)}</td>
                    <td className="small fw-semibold">{Number(rec.workingHours || 0).toFixed(2)} hrs</td>
                    <td>
                      <span className={`status-badge ${
                        rec.status === 'PRESENT' ? 'status-success'
                          : rec.status === 'LATE' ? 'status-warning'
                          : rec.status === 'ABSENT' ? 'status-danger' : 'status-neutral'
                      }`}>
                        {rec.status}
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
