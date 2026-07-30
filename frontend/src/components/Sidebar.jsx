import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Lightbulb, 
  History, 
  MessageSquare, 
  LogOut,
  ChevronRight
} from 'lucide-react';

const Sidebar = ({ onLogout }) => {
  const menuItems = [
    { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard' },
    { name: 'Submit Idea', icon: <Lightbulb size={20} />, path: '/submit' },
    { name: 'Validation History', icon: <History size={20} />, path: '/history' },
    { name: 'AI Mentor', icon: <MessageSquare size={20} />, path: '/mentor' },
  ];

  return (
    <div className="w-64 h-screen glass border-r flex flex-col fixed left-0 top-0 z-50">
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
          <Lightbulb size={24} />
        </div>
        <span className="font-bold text-xl tracking-tight text-slate-800">LaunchPad AI</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                isActive 
                  ? 'bg-primary text-white shadow-md shadow-primary/20 translate-x-1' 
                  : 'text-slate-500 hover:bg-slate-100'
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

      <div className="p-4 border-t border-slate-100">
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-slate-500 hover:text-error hover:bg-error/5 rounded-xl transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
