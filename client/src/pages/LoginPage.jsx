import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Activity, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import Button from '../components/common/Button';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email address is required';
    } else if (!/^\S+@\S+\.\S+$/.test(email)) {
      nextErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success('Welcome back to CloudPulse');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link
            to="/"
            className="mx-auto w-11 h-11 rounded-full bg-[#141414] flex items-center justify-center"
          >
            <Activity className="w-5 h-5 text-[#F4BDE4]" />
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-[#141414]">
            Sign in to CloudPulse
          </h1>
          <p className="text-sm text-[#6B6B6B]">
            DevOps Incident Management &amp; Service Monitoring
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D6] rounded-3xl p-6 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#6B6B6B]">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="engineer@company.io"
                  className={`w-full bg-[#FAF7F2] border rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414] ${
                    errors.email ? 'border-[#DC2626]' : 'border-[#E8E2D6]'
                  }`}
                />
              </div>
              {errors.email && <p className="text-xs text-[#DC2626]">{errors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#6B6B6B]">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`w-full bg-[#FAF7F2] border rounded-2xl pl-10 pr-10 py-2.5 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414] ${
                    errors.password ? 'border-[#DC2626]' : 'border-[#E8E2D6]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] hover:text-[#141414] cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#DC2626]">{errors.password}</p>}
            </div>

            <Button type="submit" loading={submitting} className="w-full py-2.5">
              Sign in
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-[#6B6B6B]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="text-[#141414] font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
