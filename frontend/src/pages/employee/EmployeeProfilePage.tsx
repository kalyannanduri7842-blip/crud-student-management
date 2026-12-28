import { useEffect, useState } from 'react';
import api, { extractErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import type { ApiEnvelope, Employee } from '../../types';
import { getInitials } from '../../utils/format';

export default function EmployeeProfilePage() {
  const { updateUserDisplayName } = useAuth();
  const [profile, setProfile] = useState<Employee | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [address, setAddress] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    api
      .get<ApiEnvelope<Employee>>('/api/employees/me')
      .then((res) => {
        const e = res.data.data;
        setProfile(e);
        setFullName(e.fullName);
        setPhone(e.phone);
        setGender(e.gender || '');
        setDateOfBirth(e.dateOfBirth || '');
        setAddress(e.address || '');
      })
      .catch((err) => setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to load profile.') }));
  }, []);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setAlertMsg(null);
    try {
      const res = await api.put<ApiEnvelope<Employee>>('/api/employees/me', {
        fullName: fullName.trim(),
        phone: phone.trim(),
        gender: gender || null,
        dateOfBirth: dateOfBirth || null,
        address: address.trim() || null,
      });
      setProfile(res.data.data);
      updateUserDisplayName(res.data.data.fullName);
      setAlertMsg({ type: 'success', text: 'Personal profile details updated successfully.' });
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Failed to update profile.') });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlertMsg(null);
    try {
      await api.post('/api/auth/change-password', { currentPassword, newPassword });
      setAlertMsg({ type: 'success', text: 'Password updated successfully.' });
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setAlertMsg({ type: 'danger', text: extractErrorMessage(err, 'Password update failed.') });
    }
  };

  if (!profile) {
    return <div className="p-4 text-muted small">Loading profile...</div>;
  }

  return (
    <div>
      <div className="mb-3">
        <h2 className="h5 mb-0 fw-semibold">My Profile</h2>
        <div className="text-muted small">View your employment assignment and update permitted personal contact details.</div>
      </div>

      {alertMsg && (
        <div className={`alert alert-${alertMsg.type} py-2 px-3 small d-flex justify-content-between align-items-center`}>
          <span>{alertMsg.text}</span>
          <button type="button" className="btn-close btn-sm" onClick={() => setAlertMsg(null)} />
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="staffora-card p-3 h-100">
            <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
              <span className="staffora-initials" style={{ width: 44, height: 44, fontSize: 15 }}>
                {getInitials(profile.fullName)}
              </span>
              <div>
                <div className="fw-bold">{profile.fullName}</div>
                <div className="text-muted small">{profile.designation}</div>
              </div>
            </div>

            <h3 className="h6 fw-semibold mb-2">Official Employment Information</h3>
            <p className="text-muted" style={{ fontSize: '12px' }}>
              Department, designation, and employment records are managed by HR Administration.
            </p>
            <dl className="row small mb-0 g-2">
              <dt className="col-5 text-muted">Employee ID</dt><dd className="col-7 mb-1 fw-medium">{profile.employeeCode}</dd>
              <dt className="col-5 text-muted">Corporate Email</dt><dd className="col-7 mb-1">{profile.email}</dd>
              <dt className="col-5 text-muted">Department</dt><dd className="col-7 mb-1">{profile.departmentName}</dd>
              <dt className="col-5 text-muted">Designation</dt><dd className="col-7 mb-1">{profile.designation}</dd>
              <dt className="col-5 text-muted">Joining Date</dt><dd className="col-7 mb-1">{profile.joiningDate}</dd>
              <dt className="col-5 text-muted">Employment Type</dt><dd className="col-7 mb-1">{profile.employmentType}</dd>
              <dt className="col-5 text-muted">Account Status</dt><dd className="col-7 mb-0">{profile.employmentStatus}</dd>
            </dl>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="staffora-card p-3 mb-3">
            <h3 className="h6 fw-semibold mb-3">Editable Personal Details</h3>
            <form onSubmit={saveProfile}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Full Name *</label>
                  <input className="form-control form-control-sm" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Phone Number *</label>
                  <input className="form-control form-control-sm" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Gender</label>
                  <select className="form-select form-select-sm" value={gender} onChange={(e) => setGender(e.target.value)}>
                    <option value="">Prefer not to say</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-medium">Date of Birth</label>
                  <input type="date" className="form-control form-control-sm" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-medium">Address</label>
                  <input className="form-control form-control-sm" value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
                <div className="col-12">
                  <button type="submit" disabled={saving} className="btn btn-sm btn-staffora">
                    {saving ? 'Saving...' : 'Save Personal Details'}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="staffora-card p-3">
            <h3 className="h6 fw-semibold mb-3">Change Password</h3>
            <form onSubmit={changePassword}>
              <div className="row g-2 align-items-end">
                <div className="col-md-4">
                  <label className="form-label small fw-medium">Current Password</label>
                  <input type="password" className="form-control form-control-sm" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <label className="form-label small fw-medium">New Password</label>
                  <input type="password" className="form-control form-control-sm" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </div>
                <div className="col-md-4">
                  <button type="submit" className="btn btn-sm btn-staffora-outline w-100">Update Password</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
