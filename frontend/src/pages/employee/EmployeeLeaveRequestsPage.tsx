import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, LeaveRequest } from '../../types';

export default function EmployeeLeaveRequestsPage() {
  const location = useLocation();
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(() =>
    (location.state as { submitted?: boolean } | null)?.submitted
      ? { type: 'success', text: 'Leave request submitted and sent to HR Administration.' }
      : null
  );

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiEnvelope<LeaveRequest[]>>('/api/leaves/my');
      setRequests(res.data.data || []);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to load leave requests.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id: number) => {
    if (!window.confirm('Cancel this pending leave request?')) return;
    try {
      await api.put(`/api/leaves/${id}/cancel`);
      setAlertMsg({ type: 'success', text: 'Leave request cancelled.' });
      await load();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Unable to cancel request.') });
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">My Leave Requests</h2>
          <div className="text-muted small">Track approval status, HR reviewer comments, and cancel pending requests.</div>
        </div>
        <Link to="/employee/apply-leave" className="btn btn-sm btn-staffora">Apply New Leave</Link>
      </div>

      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      <div className="staffora-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Leave Type</th>
                <th>Dates</th>
                <th>Days</th>
                <th>Reason</th>
                <th>Status</th>
                <th>HR Remarks</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center text-muted small py-4">Loading leave history...</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-muted small py-4">No leave requests found.</td></tr>
              ) : (
                requests.map((lr) => (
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
                    <td className="small text-muted">{lr.decisionReason || '—'}</td>
                    <td className="text-end">
                      {lr.status === 'PENDING' ? (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => handleCancel(lr.id)}
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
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
