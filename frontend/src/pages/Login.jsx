import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await authService.login(username, password);
      localStorage.setItem('user', JSON.stringify(response.data));
      navigate('/dashboard');
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to backend server. Please verify the Spring Boot service is running on port 8080.');
      } else if (typeof err.response?.data === 'string') {
        setError(err.response.data);
      } else {
        setError(err.response?.data?.message || 'Login failed. Please check your credentials or register a new account.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setUsername('admin');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>
      {/* Left side - Form */}
      <div className="flex items-center justify-center bg-white dark:bg-slate-950 px-8 py-12 transition-colors duration-200">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <img src="/logo.png" alt="Idealyze Logo" className="w-16 h-16 object-contain mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Welcome Back</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Log in to manage your startup ideas.</p>
          </div>

          {/* Quick Demo Credential Helper */}
          <div className="mb-6 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold block text-slate-800 dark:text-slate-100">Demo Account:</span>
              <span className="font-mono text-slate-500 dark:text-slate-400">admin</span> / <span className="font-mono text-slate-500 dark:text-slate-400">admin123</span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-xs font-semibold text-primary dark:text-indigo-300 bg-primary/10 dark:bg-primary/20 hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Autofill Demo
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-4 bg-error/10 text-error rounded-xl flex items-center gap-3 text-sm">
                <AlertCircle size={18} className="shrink-0" /> 
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Password</label>
                <button
                  type="button"
                  onClick={() => setShowForgotHelp((prev) => !prev)}
                  className="text-xs font-semibold text-primary dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              {showForgotHelp && (
                <p className="mb-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2">
                  Password reset emails are not enabled in local mode. Use the Demo Account (<span className="font-mono">admin</span> / <span className="font-mono">admin123</span>) or create a new account via Sign Up.
                </p>
              )}
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/20 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full btn-primary py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? 'Authenticating...' : (
                <>
                  Sign In <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-slate-600 dark:text-slate-400">
            Don&apos;t have an account? <Link to="/register" className="text-primary dark:text-indigo-400 font-bold hover:underline">Sign up for free</Link>
          </p>
        </motion.div>
      </div>

      {/* Right side - Visual */}
      <div className="hidden lg:flex flex-col justify-center bg-primary p-20 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-4xl font-bold text-white mb-6">Success favors the prepared.</h3>
          <p className="text-primary-light text-xl leading-relaxed opacity-90">
            "The best way to predict the future is to create it." Join thousands of innovators who validated their dreams here.
          </p>
        </div>
        
        {/* Accents */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-secondary/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px]"></div>
      </div>
    </div>
  );
};

export default Login;
