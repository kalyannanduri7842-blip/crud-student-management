import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { extractErrorMessage } from '../api/client';
import type { ApiEnvelope } from '../types';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [infoMsg, setInfoMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestToken = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (!email.trim()) {
      setErrorMsg('Please enter your registered email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<ApiEnvelope<{ message: string; resetToken: string | null }>>(
        '/api/auth/forgot-password',
        { email: email.trim() }
      );
      setInfoMsg(res.data.data.message);
      if (res.data.data.resetToken) {
        setToken(res.data.data.resetToken);
      }
      setStep('reset');
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Unable to process password reset request.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!token.trim() || newPassword.length < 6) {
      setErrorMsg('Provide the reset token and a new password of at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', { token: token.trim(), newPassword });
      setStep('done');
    } catch (err) {
      setErrorMsg(extractErrorMessage(err, 'Failed to reset password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="staffora-login-wrapper">
      <div className="staffora-login-box">
        <div className="d-flex align-items-center gap-2 mb-3 pb-3 border-bottom" style={{ borderColor: '#E5E7EB' }}>
          <span className="staffora-brand-mark">S</span>
          <div>
            <h1 className="h5 mb-0 fw-bold">Staffora Password Recovery</h1>
            <div className="text-muted" style={{ fontSize: '12px' }}>Account access verification</div>
          </div>
        </div>

        {errorMsg && <div className="alert alert-danger py-2 px-3 small">{errorMsg}</div>}
        {infoMsg && <div className="alert alert-success py-2 px-3 small">{infoMsg}</div>}

        {step === 'request' && (
          <form onSubmit={handleRequestToken}>
            <div className="mb-3">
              <label className="form-label fw-medium small">Registered Email</label>
              <input
                type="email"
                className="form-control form-control-sm"
                placeholder="employee@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-staffora btn-sm w-100 py-2">
              {loading ? 'Generating Token...' : 'Request Password Reset'}
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleResetPassword}>
            <div className="mb-3">
              <label className="form-label fw-medium small">Reset Token</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={token}
                onChange={(e) => setToken(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="form-label fw-medium small">New Password</label>
              <input
                type="password"
                className="form-control form-control-sm"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>
            <button type="submit" disabled={loading} className="btn btn-staffora btn-sm w-100 py-2">
              {loading ? 'Updating Password...' : 'Set New Password'}
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="small">
            <div className="alert alert-success py-2 px-3">
              Your password has been updated cleanly. You can now sign in with your new credentials.
            </div>
            <Link to="/login" className="btn btn-staffora btn-sm w-100 py-2">
              Return to Sign In
            </Link>
          </div>
        )}

        <div className="mt-3 text-center">
          <Link to="/login" className="small text-decoration-none" style={{ color: '#315B43' }}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
