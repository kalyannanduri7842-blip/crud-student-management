import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, LeaveBalance, LeaveType } from '../../types';

export default function EmployeeApplyLeavePage() {
  const navigate = useNavigate();
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<ApiEnvelope<LeaveType[]>>('/api/leaves/types'),
      api.get<ApiEnvelope<LeaveBalance[]>>('/api/leaves/balances/my'),
    ])
      .then(([typesRes, balRes]) => {
        const types = typesRes.data.data || [];
        setLeaveTypes(types);
        if (types.length > 0) setLeaveTypeId(String(types[0].id));
        setBalances(balRes.data.data || []);
      })
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load leave configuration.')));
  }, []);

  const dayCount = (() => {
    if (!startDate || !endDate) return 0;
    const s = new Date(startDate);
    const e = new Date(endDate);
    const diff = Math.floor((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 0;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!leaveTypeId || !startDate || !endDate || !reason.trim()) {
      setError('All fields are required.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/leaves', {
        leaveTypeId: Number(leaveTypeId),
        startDate,
        endDate,
        reason: reason.trim(),
      });
      navigate('/employee/leaves', { state: { submitted: true } });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to submit leave request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h2 className="h5 mb-0 fw-semibold">Apply for Leave</h2>
        <div className="text-muted small">Check your current leave balance and submit a new leave request for HR review.</div>
      </div>

      <div className="row g-3 mb-4">
        {balances.map((b) => (
          <div key={b.id} className="col-6 col-md-3">
            <div className="staffora-stat-card">
              <div className="staffora-stat-label">{b.leaveTypeName}</div>
              <div className="staffora-stat-value" style={{ color: '#315B43' }}>{b.remainingDays}</div>
              <div className="text-muted" style={{ fontSize: '11.5px' }}>
                of {b.allocatedDays} days remaining ({b.usedDays} used)
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="staffora-card p-4" style={{ maxWidth: 680 }}>
        <h3 className="h6 fw-semibold mb-3">Leave Application Form</h3>
        {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-medium">Leave Type *</label>
            <select
              className="form-select form-select-sm"
              value={leaveTypeId}
              onChange={(e) => setLeaveTypeId(e.target.value)}
            >
              {leaveTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>
                  {lt.name} ({lt.defaultAnnualDays} days/year)
                </option>
              ))}
            </select>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-md-5">
              <label className="form-label small fw-medium">Start Date *</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-5">
              <label className="form-label small fw-medium">End Date *</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-medium">Days</label>
              <input type="text" className="form-control form-control-sm bg-light" value={dayCount || '—'} readOnly />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small fw-medium">Reason *</label>
            <textarea
              className="form-control form-control-sm"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide a brief explanation for your leave request..."
              required
            />
          </div>

          <div className="d-flex gap-2">
            <button type="submit" disabled={submitting} className="btn btn-sm btn-staffora">
              {submitting ? 'Submitting...' : 'Submit Leave Request'}
            </button>
            <button type="button" className="btn btn-sm btn-staffora-outline" onClick={() => navigate('/employee/leaves')}>
              View My Requests
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
