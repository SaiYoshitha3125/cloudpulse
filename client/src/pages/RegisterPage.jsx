import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { Activity, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../services/api';
import Button from '../components/common/Button';

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Full name must be at least 2 characters';
    } else if (form.name.trim().length > 80) {
      nextErrors.name = 'Full name cannot exceed 80 characters';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address (e.g. name@gmail.com)';
    }
    if (!form.password || form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    } else if (!/^(?=.*[A-Za-z])(?=.*\d).+$/.test(form.password)) {
      nextErrors.password = 'Password must include at least one letter and one number';
    }
    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      if (res?.data?.emailSent) {
        toast.success('Account created! Confirmation email sent to your inbox.');
      } else {
        toast.success('Account created successfully');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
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
            Create your account
          </h1>
          <p className="text-sm text-[#6B6B6B]">
            Join CloudPulse to monitor services and resolve incidents
          </p>
        </div>

        <div className="bg-white border border-[#E8E2D6] rounded-3xl p-6 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#6B6B6B]">Full name</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.name}
                  onChange={updateField('name')}
                  placeholder="Alex Rivera"
                  className={`w-full bg-[#FAF7F2] border rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414] ${
                    errors.name ? 'border-[#DC2626]' : 'border-[#E8E2D6]'
                  }`}
                />
              </div>
              {errors.name && <p className="text-xs text-[#DC2626]">{errors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#6B6B6B]">Email address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.email}
                  onChange={updateField('email')}
                  placeholder="alex@company.io"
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
                  value={form.password}
                  onChange={updateField('password')}
                  placeholder="Minimum 6 characters"
                  className={`w-full bg-[#FAF7F2] border rounded-2xl pl-10 pr-10 py-2.5 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414] ${
                    errors.password ? 'border-[#DC2626]' : 'border-[#E8E2D6]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] hover:text-[#141414] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#DC2626]">{errors.password}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#6B6B6B]">Confirm password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#8E8E93] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={updateField('confirmPassword')}
                  placeholder="Re-enter password"
                  className={`w-full bg-[#FAF7F2] border rounded-2xl pl-10 pr-3.5 py-2.5 text-sm text-[#141414] placeholder-[#8E8E93] focus:outline-none focus:border-[#141414] ${
                    errors.confirmPassword ? 'border-[#DC2626]' : 'border-[#E8E2D6]'
                  }`}
                />
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-[#DC2626]">{errors.confirmPassword}</p>
              )}
            </div>

            <Button type="submit" loading={submitting} className="w-full py-2.5">
              Create account
            </Button>
          </form>

          <p className="mt-5 text-center text-xs text-[#6B6B6B]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#141414] font-semibold hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
