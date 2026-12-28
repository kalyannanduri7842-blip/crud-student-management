import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import type { ApiEnvelope, NotificationItem } from '../types';
import { formatDateTime } from '../utils/format';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiEnvelope<NotificationItem[]>>('/api/notifications');
      setItems(res.data.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load notifications.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id: number) => {
    await api.patch(`/api/notifications/${id}/read`);
    await load();
  };

  const markAllRead = async () => {
    await api.patch('/api/notifications/read-all');
    await load();
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">Notification History</h2>
          <div className="text-muted small">All HR alerts, leave updates, and attendance notifications stored in database.</div>
        </div>
        <button type="button" className="btn btn-sm btn-staffora-outline" onClick={markAllRead}>
          <CheckCheck size={15} className="me-1" />
          Mark All Read
        </button>
      </div>

      {error && <div className="alert alert-danger py-2 px-3 small">{error}</div>}

      <div className="staffora-card">
        {loading ? (
          <div className="p-4 text-center text-muted small">Loading notifications...</div>
        ) : items.length === 0 ? (
          <div className="p-4 text-center text-muted small">No notifications found.</div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Category</th>
                  <th>Notification</th>
                  <th>Received</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} style={{ backgroundColor: item.read ? '#FFFFFF' : '#F6FAF7' }}>
                    <td>
                      <span className={`status-badge ${item.read ? 'status-neutral' : 'status-success'}`}>
                        {item.read ? 'Read' : 'Unread'}
                      </span>
                    </td>
                    <td><span className="status-badge status-neutral">{item.category}</span></td>
                    <td>
                      <div className="fw-semibold" style={{ fontSize: '13.5px' }}>{item.title}</div>
                      <div className="text-muted small">{item.message}</div>
                    </td>
                    <td className="text-muted small text-nowrap">{formatDateTime(item.createdAt)}</td>
                    <td className="text-end text-nowrap">
                      <div className="d-inline-flex gap-2">
                        {!item.read && (
                          <button
                            type="button"
                            className="btn btn-sm btn-staffora-outline"
                            onClick={() => markRead(item.id)}
                          >
                            <Check size={14} className="me-1" />
                            Read
                          </button>
                        )}
                        {item.targetRoute && (
                          <button
                            type="button"
                            className="btn btn-sm btn-staffora"
                            onClick={async () => {
                              if (!item.read) await markRead(item.id);
                              navigate(item.targetRoute!);
                            }}
                          >
                            <Bell size={13} className="me-1" />
                            Open
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
