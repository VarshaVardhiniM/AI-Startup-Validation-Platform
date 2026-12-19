import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/api';
import { Mail, Lock, User, AlertCircle, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await authService.register(formData.username, formData.email, formData.password);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      if (!err.response) {
        setError('Cannot connect to backend server. Please verify the Spring Boot service is running on port 8080.');
      } else if (typeof err.response?.data === 'string') {
        setError(err.response.data);
      } else {
        setError(err.response?.data?.message || 'Registration failed. Try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">
      <div className="fixed top-5 right-5 z-50">
        <ThemeToggle />
      </div>
      {/* Left side - Visual */}
      <div className="hidden lg:flex flex-col justify-center bg-secondary p-20 relative overflow-hidden">
        <div className="relative z-10">
          <h3 className="text-4xl font-bold text-white mb-6">Build something people want.</h3>
          <p className="text-purple-200 text-xl leading-relaxed opacity-90">
            Start your journey with professional validation tools. From idea to MVP, Idealyze is your constant companion.
          </p>
        </div>
        
        {/* Accents */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/20 rounded-full blur-[120px]"></div>
      </div>

      {/* Right side - Form */}
      <div className="flex items-center justify-center bg-white dark:bg-slate-950 px-8 py-12 transition-colors duration-200">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <img src="/logo.png" alt="Idealyze Logo" className="w-16 h-16 object-contain mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Create Account</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2">Join waitlist for our next-gen platform.</p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            {error && (
              <div className="p-4 bg-error/10 text-error rounded-xl flex items-center gap-3 text-sm">
                <AlertCircle size={18} /> {error}
              </div>
            )}
            
            {success && (
              <div className="p-4 bg-success/10 text-success rounded-xl text-sm font-medium">
                {success}
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Username</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 dark:text-white rounded-xl focus:ring-2 focus:ring-secondary/20 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
                  placeholder="johndoe"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 dark:text-white rounded-xl focus:ring-2 focus:ring-secondary/20 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="password"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 dark:text-white rounded-xl focus:ring-2 focus:ring-secondary/20 focus:bg-white dark:focus:bg-slate-900 transition-all outline-none"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full bg-secondary text-white py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-secondary-dark transition-all shadow-lg shadow-secondary/20 mt-4 active:scale-[0.98] cursor-pointer"
            >
              {loading ? 'Creating Account...' : (
                <>
                  Get Started <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-slate-600 dark:text-slate-400">
            Already have an account? <Link to="/login" className="text-secondary dark:text-purple-400 font-bold hover:underline">Log in here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
