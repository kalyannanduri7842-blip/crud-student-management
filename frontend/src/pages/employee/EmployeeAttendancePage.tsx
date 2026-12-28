import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, AttendanceRecord } from '../../types';
import { formatTime } from '../../utils/format';

export default function EmployeeAttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [remarks, setRemarks] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (fromDate && toDate) {
        params.fromDate = fromDate;
        params.toDate = toDate;
      }
      const res = await api.get<ApiEnvelope<AttendanceRecord[]>>('/api/attendance/my', { params });
      setRecords(res.data.data || []);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to load attendance history.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [fromDate, toDate]);

  const todayIso = new Date().toLocaleDateString('en-CA');
  const todayRec = records.find((r) => r.attendanceDate === todayIso);
  const totalHours = records.reduce((acc, r) => acc + Number(r.workingHours || 0), 0);

  const triggerAction = async (mode: 'check-in' | 'check-out') => {
    setBusy(true);
    setAlertMsg(null);
    try {
      const res = await api.post<ApiEnvelope<AttendanceRecord>>(`/api/attendance/${mode}`, { remarks });
      setAlertMsg({ type: 'success', text: res.data.message });
      setRemarks('');
      await load();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Attendance update failed.') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h2 className="h5 mb-0 fw-semibold">My Attendance</h2>
        <div className="text-muted small">Daily check-in/check-out tracking and verified working hours history.</div>
      </div>

      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      <div className="staffora-card p-3 mb-3">
        <div className="row g-3 align-items-end">
          <div className="col-md-5">
            <div className="small text-muted mb-1">
              <Clock size={14} className="me-1" />
              Today&apos;s Status
            </div>
            <div className="fw-semibold">
              {todayRec
                ? `${todayRec.status} — In: ${formatTime(todayRec.checkInTime)}${
                    todayRec.checkOutTime ? ` | Out: ${formatTime(todayRec.checkOutTime)} (${Number(todayRec.workingHours).toFixed(2)}h)` : ''
                  }`
                : 'Not checked in yet today'}
            </div>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-medium mb-1">Shift Note (Optional)</label>
            <input
              className="form-control form-control-sm"
              placeholder="Work shift or location note..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </div>
          <div className="col-md-3 d-flex gap-2">
            <button
              type="button"
              disabled={Boolean(todayRec) || busy}
              className="btn btn-sm btn-staffora flex-fill"
              onClick={() => triggerAction('check-in')}
            >
              Check In
            </button>
            <button
              type="button"
              disabled={!todayRec || Boolean(todayRec.checkOutTime) || busy}
              className="btn btn-sm btn-staffora-outline flex-fill"
              onClick={() => triggerAction('check-out')}
            >
              Check Out
            </button>
          </div>
        </div>
      </div>

      <div className="staffora-card p-3 mb-3 d-flex flex-wrap justify-content-between align-items-end gap-2">
        <div className="d-flex gap-2 align-items-end">
          <div>
            <label className="form-label small fw-medium mb-1">From Date</label>
            <input type="date" className="form-control form-control-sm" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
          </div>
          <div>
            <label className="form-label small fw-medium mb-1">To Date</label>
            <input type="date" className="form-control form-control-sm" value={toDate} onChange={(e) => setToDate(e.target.value)} />
          </div>
          {(fromDate || toDate) && (
            <button type="button" className="btn btn-sm btn-staffora-outline" onClick={() => { setFromDate(''); setToDate(''); }}>
              Reset
            </button>
          )}
        </div>
        <div className="small">
          Total Logged Hours: <strong>{totalHours.toFixed(2)} hrs</strong> ({records.length} record(s))
        </div>
      </div>

      <div className="staffora-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Working Hours</th>
                <th>Status</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center text-muted small py-4">Loading attendance history...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan={6} className="text-center text-muted small py-4">No attendance records found.</td></tr>
              ) : (
                records.map((rec) => (
                  <tr key={rec.id}>
                    <td className="small fw-medium">{rec.attendanceDate}</td>
                    <td className="small">{formatTime(rec.checkInTime)}</td>
                    <td className="small">{formatTime(rec.checkOutTime)}</td>
                    <td className="small fw-semibold">{Number(rec.workingHours || 0).toFixed(2)} hrs</td>
                    <td>
                      <span className={`status-badge ${
                        rec.status === 'PRESENT' ? 'status-success'
                          : rec.status === 'LATE' ? 'status-warning' : 'status-neutral'
                      }`}>
                        {rec.status}
                      </span>
                    </td>
                    <td className="small text-muted">{rec.remarks || '—'}</td>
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
