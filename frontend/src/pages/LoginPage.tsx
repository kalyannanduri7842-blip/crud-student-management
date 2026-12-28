import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface LoginForm {
  email: string;
  password: string;
  rememberMe: boolean;
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    defaultValues: { email: '', password: '', rememberMe: true },
  });

  const onSubmit = async (values: LoginForm) => {
    setServerError('');
    try {
      const user = await login(values.email.trim(), values.password, values.rememberMe);
      navigate(user.role === 'ADMIN' ? '/admin' : '/employee', { replace: true });
    } catch (err) {
      setServerError(extractErrorMessage(err, 'Invalid email or password.'));
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    setServerError('');
  };

  return (
    <div className="staffora-login-wrapper">
      <div className="staffora-login-box">
        <div className="d-flex align-items-center gap-2 mb-3 pb-3 border-bottom" style={{ borderColor: '#E5E7EB' }}>
          <span className="staffora-brand-mark">S</span>
          <div>
            <h1 className="h5 mb-0 fw-bold" style={{ color: '#263238' }}>Staffora</h1>
            <div className="text-muted" style={{ fontSize: '12px' }}>Enterprise Employee Management System</div>
          </div>
        </div>

        <h2 className="h6 fw-semibold mb-1">Sign in to your account</h2>
        <p className="text-muted small mb-3">
          Enter your corporate email and password to access your HR or Employee workspace.
        </p>

        {serverError && (
          <div className="alert alert-danger py-2 px-3 small" role="alert">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="mb-3">
            <label htmlFor="login-email" className="form-label fw-medium small">Email Address</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <Mail size={14} className="text-muted" />
              </span>
              <input
                id="login-email"
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                placeholder="name@company.com"
                {...register('email', {
                  required: 'Email address is required',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
                })}
              />
              {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
            </div>
          </div>

          <div className="mb-3">
            <label htmlFor="login-password" className="form-label fw-medium small">Password</label>
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white">
                <Lock size={14} className="text-muted" />
              </span>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                placeholder="Enter your password"
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                className="btn btn-outline-secondary"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="form-check">
              <input id="rememberMe" type="checkbox" className="form-check-input" {...register('rememberMe')} />
              <label htmlFor="rememberMe" className="form-check-label small text-muted">
                Remember me
              </label>
            </div>
            <Link to="/forgot-password" className="small text-decoration-none" style={{ color: '#315B43' }}>
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={isSubmitting} className="btn btn-staffora btn-sm w-100 py-2 fw-medium">
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top" style={{ borderColor: '#E5E7EB' }}>
          <div className="text-muted fw-semibold mb-2" style={{ fontSize: '11.5px', textTransform: 'uppercase' }}>
            Demo Accounts (Quick Fill)
          </div>
          <div className="d-grid gap-2">
            <div className="d-flex justify-content-between align-items-center px-2 py-1 rounded border bg-light" style={{ fontSize: '12px' }}>
              <div>
                <span className="fw-semibold">Admin:</span> admin@gmail.com / Admin@123
              </div>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none"
                style={{ color: '#315B43', fontSize: '12px' }}
                onClick={() => fillDemo('admin@gmail.com', 'Admin@123')}
              >
                Use
              </button>
            </div>
            <div className="d-flex justify-content-between align-items-center px-2 py-1 rounded border bg-light" style={{ fontSize: '12px' }}>
              <div>
                <span className="fw-semibold">Employee:</span> employee@gmail.com / Employee@123
              </div>
              <button
                type="button"
                className="btn btn-link btn-sm p-0 text-decoration-none"
                style={{ color: '#315B43', fontSize: '12px' }}
                onClick={() => fillDemo('employee@gmail.com', 'Employee@123')}
              >
                Use
              </button>
            </div>
          </div>
          <div className="text-muted mt-2" style={{ fontSize: '11.5px' }}>
            Employee accounts are provisioned strictly by the HR Administrator.
          </div>
        </div>
      </div>
    </div>
  );
}
