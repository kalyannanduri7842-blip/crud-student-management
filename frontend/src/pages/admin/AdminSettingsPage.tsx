import { useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, AuditLogItem } from '../../types';
import { formatDateTime } from '../../utils/format';

export default function AdminSettingsPage() {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const loadLogs = async () => {
    try {
      const res = await api.get<ApiEnvelope<AuditLogItem[]>>('/api/settings/audit-logs');
      setAuditLogs(res.data.data || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const sendAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertMsg(null);
    if (!title.trim() || !message.trim()) {
      setAlertMsg({ type: 'danger', text: 'Title and announcement message are required.' });
      return;
    }
    try {
      const res = await api.post<ApiEnvelope<{ recipients: number }>>('/api/settings/announcement', {
        title: title.trim(),
        message: message.trim(),
      });
      setAlertMsg({ type: 'success', text: res.data.message });
      setTitle('');
      setMessage('');
      await loadLogs();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to broadcast announcement.') });
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertMsg(null);
    try {
      await api.post('/api/auth/change-password', { currentPassword, newPassword });
      setAlertMsg({ type: 'success', text: 'Admin password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      await loadLogs();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to update password.') });
    }
  };

  return (
    <div>
      <div className="mb-3">
        <h2 className="h5 mb-0 fw-semibold">Administration Settings</h2>
        <div className="text-muted small">Broadcast employee announcements, manage credentials, and inspect audit history.</div>
      </div>

      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      <div className="row g-3 mb-4">
        <div className="col-lg-6">
          <div className="staffora-card p-3 h-100">
            <h3 className="h6 fw-semibold mb-1">Broadcast Employee Announcement</h3>
            <p className="text-muted small mb-3">Sends a persistent notification to every active employee account.</p>
            <form onSubmit={sendAnnouncement}>
              <div className="mb-2">
                <label className="form-label small fw-medium">Announcement Title *</label>
                <input
                  className="form-control form-control-sm"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Year-End Leave Carry-Forward Policy"
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-medium">Message *</label>
                <textarea
                  className="form-control form-control-sm"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write official HR communication..."
                />
              </div>
              <button type="submit" className="btn btn-sm btn-staffora">Send Announcement</button>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="staffora-card p-3 h-100">
            <h3 className="h6 fw-semibold mb-1">Update Administrator Password</h3>
            <p className="text-muted small mb-3">Override demo credentials before public deployment via form or env vars.</p>
            <form onSubmit={changePassword}>
              <div className="mb-2">
                <label className="form-label small fw-medium">Current Password *</label>
                <input
                  type="password"
                  className="form-control form-control-sm"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              <div className="mb-3">
                <label className="form-label small fw-medium">New Password (min 6 chars) *</label>
                <input
                  type="password"
                  className="form-control form-control-sm"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-sm btn-staffora-outline">Update Password</button>
            </form>
          </div>
        </div>
      </div>

      <div className="staffora-card">
        <div className="px-3 py-2 border-bottom">
          <h3 className="h6 mb-0 fw-semibold">System Audit Trail (Latest 50 Actions)</h3>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="small text-muted text-nowrap">{formatDateTime(log.createdAt)}</td>
                  <td className="small">{log.actorEmail}</td>
                  <td><span className="status-badge status-neutral">{log.action}</span></td>
                  <td className="small">{log.entityType} {log.entityId ? `#${log.entityId}` : ''}</td>
                  <td className="small">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
