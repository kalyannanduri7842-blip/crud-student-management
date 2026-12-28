import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Edit2, Eye, Plus, Search, Trash2, UserX } from 'lucide-react';
import api, { extractErrorMessage } from '../../api/client';
import type { ApiEnvelope, Department, Employee, EmploymentStatus, EmploymentType, PageResult } from '../../types';
import { formatCurrency, getInitials } from '../../utils/format';

interface EmployeeFormValues {
  fullName: string;
  email: string;
  phone: string;
  gender: string;
  dateOfBirth: string;
  address: string;
  departmentId: string;
  designation: string;
  joiningDate: string;
  employmentType: EmploymentType;
  salary: string;
  employmentStatus: EmploymentStatus;
  initialPassword: string;
}

export default function AdminEmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [q, setQ] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [designation, setDesignation] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [modalError, setModalError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EmployeeFormValues>();

  const loadDepartments = async () => {
    const res = await api.get<ApiEnvelope<Department[]>>('/api/departments');
    setDepartments(res.data.data || []);
  };

  const loadEmployees = async (targetPage = page) => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page: targetPage, size: 8 };
      if (q.trim()) params.q = q.trim();
      if (departmentId) params.departmentId = departmentId;
      if (designation.trim()) params.designation = designation.trim();
      if (status) params.status = status;

      const res = await api.get<ApiEnvelope<PageResult<Employee>>>('/api/employees', { params });
      setEmployees(res.data.data.content || []);
      setTotalPages(res.data.data.totalPages || 0);
      setTotalElements(res.data.data.totalElements || 0);
      setPage(res.data.data.number || 0);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to fetch employees.') });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments().catch(() => {});
  }, []);

  useEffect(() => {
    loadEmployees(0);
  }, [departmentId, status]);

  const openAddModal = () => {
    setEditingEmployee(null);
    setModalError('');
    reset({
      fullName: '',
      email: '',
      phone: '',
      gender: 'Male',
      dateOfBirth: '',
      address: '',
      departmentId: departments[0] ? String(departments[0].id) : '',
      designation: '',
      joiningDate: new Date().toISOString().slice(0, 10),
      employmentType: 'FULL_TIME',
      salary: '60000',
      employmentStatus: 'ACTIVE',
      initialPassword: 'Employee@123',
    });
    setShowFormModal(true);
  };

  const openEditModal = (emp: Employee) => {
    setEditingEmployee(emp);
    setModalError('');
    reset({
      fullName: emp.fullName,
      email: emp.email,
      phone: emp.phone,
      gender: emp.gender || '',
      dateOfBirth: emp.dateOfBirth || '',
      address: emp.address || '',
      departmentId: String(emp.departmentId),
      designation: emp.designation,
      joiningDate: emp.joiningDate,
      employmentType: emp.employmentType,
      salary: String(emp.salary),
      employmentStatus: emp.employmentStatus,
      initialPassword: '',
    });
    setShowFormModal(true);
  };

  const onSubmitEmployee = async (values: EmployeeFormValues) => {
    setModalError('');
    const payload = {
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      gender: values.gender || null,
      dateOfBirth: values.dateOfBirth || null,
      address: values.address.trim() || null,
      departmentId: Number(values.departmentId),
      designation: values.designation.trim(),
      joiningDate: values.joiningDate,
      employmentType: values.employmentType,
      salary: Number(values.salary),
      employmentStatus: values.employmentStatus,
      ...(editingEmployee ? {} : { initialPassword: values.initialPassword || 'Employee@123' }),
    };

    try {
      if (editingEmployee) {
        await api.put(`/api/employees/${editingEmployee.id}`, payload);
        setAlertMsg({ type: 'success', text: `Updated ${values.fullName} successfully.` });
      } else {
        await api.post('/api/employees', payload);
        setAlertMsg({ type: 'success', text: `Created employee account for ${values.fullName}.` });
      }
      setShowFormModal(false);
      await loadEmployees(editingEmployee ? page : 0);
    } catch (err) {
      setModalError(extractErrorMessage(err, 'Failed to save employee record.'));
    }
  };

  const handleDeactivateOrDelete = async (emp: Employee, permanent: boolean) => {
    const label = permanent ? `permanently delete ${emp.fullName}` : `deactivate ${emp.fullName}`;
    if (!window.confirm(`Are you sure you want to ${label}?`)) return;
    try {
      await api.delete(`/api/employees/${emp.id}`, { params: { permanent } });
      setAlertMsg({ type: 'success', text: permanent ? 'Employee deleted.' : 'Employee deactivated.' });
      await loadEmployees(page);
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Action failed.') });
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h2 className="h5 mb-0 fw-semibold">Employee Directory</h2>
          <div className="text-muted small">Add, update, search, filter, and manage corporate employee accounts ({totalElements} total).</div>
        </div>
        <button type="button" className="btn btn-sm btn-staffora d-inline-flex align-items-center gap-1" onClick={openAddModal}>
          <Plus size={15} />
          Add Employee
        </button>
      </div>

      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      <div className="staffora-card p-3 mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label small fw-medium mb-1">Search Employee</label>
            <div className="input-group input-group-sm">
              <input
                type="text"
                className="form-control"
                placeholder="Name, email, code, or designation..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && loadEmployees(0)}
              />
              <button type="button" className="btn btn-staffora-outline" onClick={() => loadEmployees(0)}>
                <Search size={14} />
              </button>
            </div>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-medium mb-1">Department</label>
            <select className="form-select form-select-sm" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label small fw-medium mb-1">Designation</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Exact designation..."
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && loadEmployees(0)}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-medium mb-1">Status</label>
            <select className="form-select form-select-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">All</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="ON_LEAVE">ON_LEAVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>
        </div>
      </div>

      <div className="staffora-card">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Employee ID</th>
                <th>Department &amp; Designation</th>
                <th>Joining Date</th>
                <th>Salary</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center text-muted small py-4">Loading employees...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-muted small py-4">No employees match the current filters.</td></tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span className="staffora-initials">{getInitials(emp.fullName)}</span>
                        <div>
                          <div className="fw-medium">{emp.fullName}</div>
                          <div className="text-muted small">{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="small fw-medium">{emp.employeeCode}</td>
                    <td>
                      <div>{emp.departmentName}</div>
                      <div className="text-muted small">{emp.designation}</div>
                    </td>
                    <td className="small">{emp.joiningDate}</td>
                    <td className="small">{formatCurrency(emp.salary)}</td>
                    <td>
                      <span className={`status-badge ${
                        emp.employmentStatus === 'ACTIVE' ? 'status-success'
                          : emp.employmentStatus === 'ON_LEAVE' ? 'status-warning' : 'status-danger'
                      }`}>
                        {emp.employmentStatus}
                      </span>
                    </td>
                    <td className="text-end text-nowrap">
                      <div className="btn-group btn-group-sm">
                        <button type="button" className="btn btn-staffora-outline" title="View" onClick={() => setViewingEmployee(emp)}>
                          <Eye size={14} />
                        </button>
                        <button type="button" className="btn btn-staffora-outline" title="Edit" onClick={() => openEditModal(emp)}>
                          <Edit2 size={14} />
                        </button>
                        {emp.employmentStatus !== 'INACTIVE' && (
                          <button
                            type="button"
                            className="btn btn-staffora-outline text-warning"
                            title="Deactivate"
                            onClick={() => handleDeactivateOrDelete(emp, false)}
                          >
                            <UserX size={14} />
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn btn-staffora-outline text-danger"
                          title="Delete"
                          onClick={() => handleDeactivateOrDelete(emp, true)}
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

        {totalPages > 1 && (
          <div className="px-3 py-2 border-top d-flex justify-content-between align-items-center small">
            <span className="text-muted">Page {page + 1} of {totalPages}</span>
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-staffora-outline"
                disabled={page === 0}
                onClick={() => loadEmployees(page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="btn btn-staffora-outline"
                disabled={page + 1 >= totalPages}
                onClick={() => loadEmployees(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {showFormModal && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} role="dialog">
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title h6 fw-semibold">
                  {editingEmployee ? `Edit Employee — ${editingEmployee.employeeCode}` : 'Add New Employee'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setShowFormModal(false)} />
              </div>
              <form onSubmit={handleSubmit(onSubmitEmployee)}>
                <div className="modal-body">
                  {modalError && <div className="alert alert-danger py-2 px-3 small">{modalError}</div>}
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Full Name *</label>
                      <input
                        className={`form-control form-control-sm ${errors.fullName ? 'is-invalid' : ''}`}
                        {...register('fullName', { required: 'Full name is required' })}
                      />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Corporate Email *</label>
                      <input
                        type="email"
                        className={`form-control form-control-sm ${errors.email ? 'is-invalid' : ''}`}
                        {...register('email', { required: 'Valid email is required' })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Phone *</label>
                      <input
                        className={`form-control form-control-sm ${errors.phone ? 'is-invalid' : ''}`}
                        {...register('phone', { required: 'Phone is required' })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Gender</label>
                      <select className="form-select form-select-sm" {...register('gender')}>
                        <option value="">Prefer not to say</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Date of Birth</label>
                      <input type="date" className="form-control form-control-sm" {...register('dateOfBirth')} />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Department *</label>
                      <select
                        className={`form-select form-select-sm ${errors.departmentId ? 'is-invalid' : ''}`}
                        {...register('departmentId', { required: 'Department is required' })}
                      >
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-medium">Designation *</label>
                      <input
                        className={`form-control form-control-sm ${errors.designation ? 'is-invalid' : ''}`}
                        {...register('designation', { required: 'Designation is required' })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Joining Date *</label>
                      <input
                        type="date"
                        className={`form-control form-control-sm ${errors.joiningDate ? 'is-invalid' : ''}`}
                        {...register('joiningDate', { required: 'Joining date is required' })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Employment Type *</label>
                      <select className="form-select form-select-sm" {...register('employmentType')}>
                        <option value="FULL_TIME">FULL_TIME</option>
                        <option value="PART_TIME">PART_TIME</option>
                        <option value="CONTRACT">CONTRACT</option>
                        <option value="INTERN">INTERN</option>
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Monthly Salary (INR) *</label>
                      <input
                        type="number"
                        step="0.01"
                        className={`form-control form-control-sm ${errors.salary ? 'is-invalid' : ''}`}
                        {...register('salary', { required: 'Salary is required' })}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-medium">Employment Status</label>
                      <select className="form-select form-select-sm" {...register('employmentStatus')}>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="ON_LEAVE">ON_LEAVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                      </select>
                    </div>
                    {!editingEmployee && (
                      <div className="col-md-8">
                        <label className="form-label small fw-medium">Initial Login Password *</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          {...register('initialPassword', { minLength: { value: 6, message: 'Min 6 characters' } })}
                        />
                      </div>
                    )}
                    <div className="col-12">
                      <label className="form-label small fw-medium">Residential Address</label>
                      <input className="form-control form-control-sm" {...register('address')} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-sm btn-staffora-outline" onClick={() => setShowFormModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" disabled={isSubmitting} className="btn btn-sm btn-staffora">
                    {isSubmitting ? 'Saving...' : editingEmployee ? 'Update Employee' : 'Create Employee'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {viewingEmployee && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.4)' }} role="dialog">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title h6 fw-semibold">Employee Profile — {viewingEmployee.employeeCode}</h5>
                <button type="button" className="btn-close" onClick={() => setViewingEmployee(null)} />
              </div>
              <div className="modal-body small">
                <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                  <span className="staffora-initials" style={{ width: 42, height: 42, fontSize: 15 }}>
                    {getInitials(viewingEmployee.fullName)}
                  </span>
                  <div>
                    <div className="fw-bold fs-6">{viewingEmployee.fullName}</div>
                    <div className="text-muted">{viewingEmployee.designation} · {viewingEmployee.departmentName}</div>
                  </div>
                </div>
                <dl className="row mb-0 g-2">
                  <dt className="col-5 text-muted">Email</dt><dd className="col-7 mb-1">{viewingEmployee.email}</dd>
                  <dt className="col-5 text-muted">Phone</dt><dd className="col-7 mb-1">{viewingEmployee.phone}</dd>
                  <dt className="col-5 text-muted">Gender</dt><dd className="col-7 mb-1">{viewingEmployee.gender || '—'}</dd>
                  <dt className="col-5 text-muted">Date of Birth</dt><dd className="col-7 mb-1">{viewingEmployee.dateOfBirth || '—'}</dd>
                  <dt className="col-5 text-muted">Joining Date</dt><dd className="col-7 mb-1">{viewingEmployee.joiningDate}</dd>
                  <dt className="col-5 text-muted">Employment Type</dt><dd className="col-7 mb-1">{viewingEmployee.employmentType}</dd>
                  <dt className="col-5 text-muted">Salary</dt><dd className="col-7 mb-1">{formatCurrency(viewingEmployee.salary)}</dd>
                  <dt className="col-5 text-muted">Status</dt><dd className="col-7 mb-1">{viewingEmployee.employmentStatus}</dd>
                  <dt className="col-5 text-muted">Address</dt><dd className="col-7 mb-0">{viewingEmployee.address || '—'}</dd>
                </dl>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-sm btn-staffora-outline" onClick={() => setViewingEmployee(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
