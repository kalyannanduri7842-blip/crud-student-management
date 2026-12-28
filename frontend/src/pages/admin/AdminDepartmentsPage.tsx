import { useEffect, useState } from 'react';
import { Edit2, Plus, Power, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, Department } from '../../types';

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Department | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [managerName, setManagerName] = useState('');
  const [description, setDescription] = useState('');
  const [active, setActive] = useState(true);
  const [modalError, setModalError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get<ApiEnvelope<Department[]>>('/api/departments');
      setDepartments(res.data.data || []);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to load departments.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setCode('');
    setName('');
    setManagerName('');
    setDescription('');
    setActive(true);
    setModalError('');
    setShowModal(true);
  };

  const openEdit = (dept: Department) => {
    setEditing(dept);
    setCode(dept.code);
    setName(dept.name);
    setManagerName(dept.managerName || '');
    setDescription(dept.description || '');
    setActive(dept.active);
    setModalError('');
    setShowModal(true);
  };

  const saveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    if (!code.trim() || !name.trim()) {
      setModalError('Department code and name are required.');
      return;
    }
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        name: name.trim(),
        managerName: managerName.trim() || null,
        description: description.trim() || null,
        active,
      };
      if (editing) {
        await api.put(`/api/departments/${editing.id}`, payload);
        setAlertMsg({ type: 'success', text: `Updated department ${name}.` });
      } else {
        await api.post('/api/departments', payload);
        setAlertMsg({ type: 'success', text: `Created department ${name}.` });
      }
      setShowModal(false);
      await load();
    } catch (err) {
      setModalError(extractErrorMessage(err, 'Failed to save department.'));
    }
  };

  const toggleStatus = async (dept: Department) => {
    try {
      await api.patch(`/api/departments/${dept.id}/status`, null, { params: { active: !dept.active } });
      await load();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to update status.') });
    }
  };

  const removeDepartment = async (dept: Department) => {
    if (!window.confirm(`Delete department ${dept.name}?`)) return;
    try {
      await api.delete(`/api/departments/${dept.id}`);
      setAlertMsg({ type: 'success', text: `Deleted department ${dept.name}.` });
      await load();
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Unable to delete department.') });
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">Department Management</h2>
          <div className="text-muted small">Configure company departments, managers, and active headcounts.</div>
        </div>
        <button type="button" className="btn btn-sm btn-staffora d-inline-flex align-items-center gap-1" onClick={openCreate}>
          <Plus size={15} />
          Add Department
        </button>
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
                <th>Code</th>
                <th>Department Name</th>
                <th>Manager</th>
                <th>Employees</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center text-muted small py-4">Loading departments...</td></tr>
              ) : (
                departments.map((d) => (
                  <tr key={d.id}>
                    <td className="small fw-semibold">{d.code}</td>
                    <td>
                      <div className="fw-medium">{d.name}</div>
                      <div className="text-muted small">{d.description || '—'}</div>
                    </td>
                    <td className="small">{d.managerName || '—'}</td>
                    <td className="fw-semibold">{d.employeeCount}</td>
                    <td>
                      <span className={`status-badge ${d.active ? 'status-success' : 'status-neutral'}`}>
                        {d.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="btn-group btn-group-sm">
                        <button type="button" className="btn btn-staffora-outline" title="Edit" onClick={() => openEdit(d)}>
                          <Edit2 size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-staffora-outline"
                          title={d.active ? 'Deactivate' : 'Activate'}
                          onClick={() => toggleStatus(d)}
                        >
                          <Power size={14} />
                        </button>
                        <button
                          type="button"
                          className="btn btn-staffora-outline text-danger"
                          title="Delete"
                          onClick={() => removeDepartment(d)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} role="dialog">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title h6 fw-semibold">{editing ? 'Edit Department' : 'Create Department'}</h5>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)} />
              </div>
              <form onSubmit={saveDepartment}>
                <div className="modal-body">
                  {modalError && <div className="alert alert-danger py-2 px-3 small">{modalError}</div>}
                  <div className="mb-3">
                    <label className="form-label small fw-medium">Department Code *</label>
                    <input className="form-control form-control-sm" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. ENG" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-medium">Department Name *</label>
                    <input className="form-control form-control-sm" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Product Engineering" />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-medium">Department Manager</label>
                    <input className="form-control form-control-sm" value={managerName} onChange={(e) => setManagerName(e.target.value)} />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-medium">Description</label>
                    <textarea className="form-control form-control-sm" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
                  </div>
                  <div className="form-check">
                    <input id="deptActive" type="checkbox" className="form-check-input" checked={active} onChange={(e) => setActive(e.target.checked)} />
                    <label htmlFor="deptActive" className="form-check-label small">Department is active</label>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-sm btn-staffora-outline" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-sm btn-staffora">Save Department</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
