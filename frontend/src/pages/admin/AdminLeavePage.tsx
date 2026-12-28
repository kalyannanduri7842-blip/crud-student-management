import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, LeaveBalance, LeaveRequest, LeaveStatus } from '../../types';
import { formatDateTime } from '../../utils/format';

export default function AdminLeavePage() {
  const [tab, setTab] = useState<'requests' | 'balances'>('requests');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [requests, setRequests] = useState<LeaveRequest[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const [decisionTarget, setDecisionTarget] = useState<{ item: LeaveRequest; mode: 'approve' | 'reject' } | null>(null);
  const [decisionReason, setDecisionReason] = useState('');
  const [modalError, setModalError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [reqRes, balRes] = await Promise.all([
        api.get<ApiEnvelope<LeaveRequest[]>>('/api/leaves/all', {
          params: statusFilter ? { status: statusFilter } : {},
        }),
        api.get<ApiEnvelope<LeaveBalance[]>>('/api/leaves/balances/all'),
      ]);
      setRequests(reqRes.data.data || []);
      setBalances(balRes.data.data || []);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to fetch leave data.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const submitDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionTarget) return;
    setModalError('');
    if (decisionTarget.mode === 'reject' && !decisionReason.trim()) {
      setModalError('A clear rejection reason is required.');
      return;
    }
    try {
      await api.put(`/api/leaves/${decisionTarget.item.id}/${decisionTarget.mode}`, {
        reason: decisionReason.trim(),
      });
      setAlertMsg({
        type: 'success',
        text: `Leave request #${decisionTarget.item.id} ${decisionTarget.mode === 'approve' ? 'approved' : 'rejected'}.`,
      });
      setDecisionTarget(null);
      setDecisionReason('');
      await loadData();
    } catch (err) {
      setModalError(extractErrorMessage(err, 'Unable to update leave status.'));
    }
  };

  const statusClass = (s: LeaveStatus) =>
    s === 'APPROVED' ? 'status-success'
      : s === 'PENDING' ? 'status-warning'
      : s === 'REJECTED' ? 'status-danger' : 'status-neutral';

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">Leave Management</h2>
          <div className="text-muted small">Approve or reject employee leave requests and inspect live annual leave balances.</div>
        </div>
        <div className="btn-group btn-group-sm">
          <button
            type="button"
            className={`btn ${tab === 'requests' ? 'btn-staffora' : 'btn-staffora-outline'}`}
            onClick={() => setTab('requests')}
          >
            Leave Requests
          </button>
          <button
            type="button"
            className={`btn ${tab === 'balances' ? 'btn-staffora' : 'btn-staffora-outline'}`}
            onClick={() => setTab('balances')}
          >
            Employee Leave Balances
          </button>
        </div>
      </div>

      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      {tab === 'requests' ? (
        <>
          <div className="staffora-card p-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2">
              <span className="small fw-medium text-muted">Status Filter:</span>
              <select
                className="form-select form-select-sm"
                style={{ width: 170 }}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
            <div className="small text-muted">Showing {requests.length} leave request(s)</div>
          </div>

          <div className="staffora-card">
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Duration</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Decision History</th>
                    <th className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7} className="text-center text-muted small py-4">Loading leave requests...</td></tr>
                  ) : requests.length === 0 ? (
                    <tr><td colSpan={7} className="text-center text-muted small py-4">No leave requests found.</td></tr>
                  ) : (
                    requests.map((lr) => (
                      <tr key={lr.id}>
                        <td>
                          <div className="fw-medium">{lr.employeeName}</div>
                          <div className="text-muted small">{lr.employeeCode} · {lr.departmentName}</div>
                        </td>
                        <td className="small fw-medium">{lr.leaveTypeName}</td>
                        <td className="small">
                          <div>{lr.startDate} to {lr.endDate}</div>
                          <div className="text-muted">{lr.totalDays} day(s)</div>
                        </td>
                        <td className="small" style={{ maxWidth: 230 }}>{lr.reason}</td>
                        <td><span className={`status-badge ${statusClass(lr.status)}`}>{lr.status}</span></td>
                        <td className="small text-muted">
                          {lr.reviewedByName ? (
                            <>
                              <div>{lr.reviewedByName}</div>
                              <div>{lr.decisionReason}</div>
                              <div>{formatDateTime(lr.reviewedAt)}</div>
                            </>
                          ) : 'Awaiting review'}
                        </td>
                        <td className="text-end text-nowrap">
                          {lr.status === 'PENDING' ? (
                            <div className="btn-group btn-group-sm">
                              <button
                                type="button"
                                className="btn btn-staffora"
                                onClick={() => {
                                  setDecisionTarget({ item: lr, mode: 'approve' });
                                  setDecisionReason('Approved by HR Administration');
                                  setModalError('');
                                }}
                              >
                                <Check size={13} className="me-1" />
                                Approve
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => {
                                  setDecisionTarget({ item: lr, mode: 'reject' });
                                  setDecisionReason('');
                                  setModalError('');
                                }}
                              >
                                <X size={13} className="me-1" />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-muted small">Finalized</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="staffora-card">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Leave Type</th>
                  <th>Year</th>
                  <th>Allocated</th>
                  <th>Used</th>
                  <th>Remaining</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <div className="fw-medium">{b.employeeName}</div>
                      <div className="text-muted small">{b.employeeCode}</div>
                    </td>
                    <td className="small">{b.departmentName}</td>
                    <td className="small fw-medium">{b.leaveTypeName}</td>
                    <td className="small">{b.leaveYear}</td>
                    <td className="small">{b.allocatedDays}</td>
                    <td className="small text-muted">{b.usedDays}</td>
                    <td className="small fw-bold" style={{ color: '#315B43' }}>{b.remainingDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {decisionTarget && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} role="dialog">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title h6 fw-semibold">
                  {decisionTarget.mode === 'approve' ? 'Approve Leave Request' : 'Reject Leave Request'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setDecisionTarget(null)} />
              </div>
              <form onSubmit={submitDecision}>
                <div className="modal-body small">
                  {modalError && <div className="alert alert-danger py-2 px-3">{modalError}</div>}
                  <p className="mb-2">
                    Employee: <strong>{decisionTarget.item.employeeName}</strong> ({decisionTarget.item.leaveTypeName},{' '}
                    {decisionTarget.item.totalDays} day(s))
                  </p>
                  <label className="form-label fw-medium">
                    {decisionTarget.mode === 'approve' ? 'Approval Note (Optional)' : 'Rejection Reason *'}
                  </label>
                  <textarea
                    className="form-control form-control-sm"
                    rows={3}
                    value={decisionReason}
                    onChange={(e) => setDecisionReason(e.target.value)}
                    placeholder={decisionTarget.mode === 'reject' ? 'Provide business reason for rejection...' : 'Optional approval remarks...'}
                  />
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-sm btn-staffora-outline" onClick={() => setDecisionTarget(null)}>Cancel</button>
                  <button
                    type="submit"
                    className={`btn btn-sm ${decisionTarget.mode === 'approve' ? 'btn-staffora' : 'btn-danger'}`}
                  >
                    {decisionTarget.mode === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
