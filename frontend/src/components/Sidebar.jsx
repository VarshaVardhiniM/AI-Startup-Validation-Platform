import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Lightbulb, 
  History, 
  GitCompare,
  MessageSquare, 
  UserCog,
  LogOut,
  ChevronRight,
  X
} from 'lucide-react';

const Sidebar = ({ onLogout, isOpen = false, onClose }) => {
  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Submit Idea', icon: <Lightbulb size={20} />, path: '/submit' },
    { name: 'Validation History', icon: <History size={20} />, path: '/history' },
    { name: 'Compare Ideas', icon: <GitCompare size={20} />, path: '/compare' },
    { name: 'AI Mentor', icon: <MessageSquare size={20} />, path: '/mentor' },
    { name: 'Profile', icon: <UserCog size={20} />, path: '/profile' },
  ];

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 md:hidden"
          onClick={onClose}
        />
      )}
      <div
        className={`w-64 h-screen glass border-r border-slate-200/80 dark:border-slate-800 flex flex-col fixed left-0 top-0 z-50 transition-transform duration-200 bg-white/95 dark:bg-slate-900/95 md:bg-white/80 dark:md:bg-slate-900/85 ${
          isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Idealyze Logo" className="w-10 h-10 object-contain shrink-0" />
            <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-slate-100 leading-none">Idealyze</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menuItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={() => onClose?.()}
              className={({ isActive }) =>
                `flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                  isActive 
                    ? 'bg-primary text-white shadow-md shadow-primary/20 translate-x-1' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span className="font-medium">{item.name}</span>
              </div>
              <ChevronRight size={16} opacity={0.5} />
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 dark:text-slate-400 hover:text-error hover:bg-error/5 rounded-xl transition-all cursor-pointer"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
