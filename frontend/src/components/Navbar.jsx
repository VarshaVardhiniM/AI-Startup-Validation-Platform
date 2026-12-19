import { useState } from 'react';
import { Bell, Menu, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

const Navbar = ({ pageTitle, onMenuClick }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [query, setQuery] = useState('');
  const [showNotice, setShowNotice] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/history?q=${encodeURIComponent(trimmed)}` : '/history');
  };

  return (
    <header className="h-20 glass border-b border-slate-200/70 dark:border-slate-800 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 backdrop-blur-lg bg-white/70 dark:bg-slate-900/75">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-100 truncate">{pageTitle}</h1>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your ideas..." 
            className="pl-10 pr-4 py-2 bg-slate-100 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400 rounded-full border-none focus:ring-2 focus:ring-primary/20 transition-all w-64 text-sm outline-none"
          />
        </form>

        <ThemeToggle />

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotice((prev) => !prev)}
            className="relative p-2 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all cursor-pointer"
            title="Notifications"
          >
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-success rounded-full border-2 border-white dark:border-slate-900"></span>
          </button>

          {showNotice && (
            <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-premium border border-slate-100 dark:border-slate-800 p-4 z-50">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Platform Status</p>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                Idealyze AI engine is connected and ready. Submit an idea or open Validation History to inspect reports.
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-700 hover:opacity-80 transition-opacity cursor-pointer text-left"
          title="Account Settings"
        >
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{user?.username}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role}</p>
          </div>
          <div className="w-10 h-10 bg-secondary/10 dark:bg-secondary/20 text-secondary dark:text-purple-300 rounded-full flex items-center justify-center font-bold">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
