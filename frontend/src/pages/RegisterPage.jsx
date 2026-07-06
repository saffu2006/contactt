import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/contactService';
import { useForm } from '../hooks/useForm';
import { Mail, Lock, Eye, EyeOff, User, Contact, ArrowRight, Crown, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const validate = (v) => {
  const e = {};
  if (!v.username.trim()) e.username = 'Username is required';
  else if (v.username.length < 3) e.username = 'Username must be at least 3 characters';
  if (!v.email) e.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = 'Invalid email';
  if (!v.password) e.password = 'Password is required';
  else if (v.password.length < 6) e.password = 'Password must be at least 6 characters';
  return e;
};

const RegisterPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('USER');
  const [adminTaken, setAdminTaken] = useState(false);
  const { values, errors, handleChange, handleBlur, validateAll } = useForm(
    { username: '', email: '', password: '' }, validate
  );

  useEffect(() => {
    // Check if admin already exists
    authService.checkAdmin().then((res) => setAdminTaken(res.data.data.exists)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateAll()) return;
    setLoading(true);
    try {
      const res = await authService.register({ ...values, role });
      login(res.data.data.user, res.data.data.token);
      toast.success(`${role === 'ADMIN' ? 'Admin' : 'User'} account created!`);
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl shadow-xl shadow-violet-500/30 mb-4">
            <Contact className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">ContactHub</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Create your account</p>
        </div>

        <div className="card p-8 shadow-xl">
          {/* Role Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Register as</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('USER')}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                  role === 'USER'
                    ? 'border-violet-500 bg-violet-50 dark:bg-violet-900/20 text-violet-700 dark:text-violet-400'
                    : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-violet-300'
                }`}
              >
                <UserCircle className="w-7 h-7" />
                <span className="font-semibold text-sm">User</span>
                <span className="text-xs opacity-70">Manage your contacts</span>
              </button>
              <button
                type="button"
                onClick={() => !adminTaken && setRole('ADMIN')}
                disabled={adminTaken}
                className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 ${
                  adminTaken
                    ? 'border-gray-200 dark:border-gray-700 text-gray-300 dark:text-gray-600 cursor-not-allowed opacity-50'
                    : role === 'ADMIN'
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-400'
                      : 'border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:border-rose-300'
                }`}
              >
                <Crown className="w-7 h-7" />
                <span className="font-semibold text-sm">Admin</span>
                <span className="text-xs opacity-70">{adminTaken ? 'Slot taken' : 'Full system access'}</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { name: 'username', label: 'Username', icon: User, type: 'text', placeholder: 'johndoe' },
              { name: 'email', label: 'Email Address', icon: Mail, type: 'email', placeholder: 'you@example.com' },
            ].map(({ name, label, icon: Icon, type, placeholder }) => (
              <div key={name}>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type={type} name={name} value={values[name]} onChange={handleChange} onBlur={handleBlur}
                    placeholder={placeholder} className={`input-field pl-10 ${errors[name] ? 'border-red-400' : ''}`} />
                </div>
                {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type={showPass ? 'text' : 'password'} name="password" value={values.password}
                  onChange={handleChange} onBlur={handleBlur} placeholder="Min. 6 characters"
                  className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-400' : ''}`} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center gap-2 font-semibold px-6 py-2.5 rounded-xl transition-all duration-200 shadow-lg active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-white ${
                role === 'ADMIN'
                  ? 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 shadow-rose-500/25'
                  : 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 shadow-violet-500/25'
              }`}
            >
              {loading ? 'Creating account...' : (<>Create {role === 'ADMIN' ? 'Admin' : 'User'} Account <ArrowRight className="w-4 h-4" /></>)}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-violet-600 dark:text-violet-400 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
