import React from 'react';
import { LayoutDashboard, ClipboardList, Car, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
  const { logout } = useApp();

  const menuItems = [
    { id: 'dashboard', label: 'لوحة القيادة', icon: LayoutDashboard },
    { id: 'tasks', label: 'إدارة المهام', icon: ClipboardList },
    { id: 'accidents', label: 'حوادث المرور', icon: Car },
  ];

  return (
    <div className="fixed right-0 top-0 h-screen w-64 bg-gradient-to-b from-slate-900 to-slate-800 dark:from-slate-950 dark:to-slate-900 text-white shadow-2xl">
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold text-center">منصة إنجاز</h1>
        <p className="text-sm text-slate-400 text-center mt-2">مكتب أمن الطرقات</p>
      </div>

      <nav className="mt-6">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-6 py-4 transition-all duration-200 ${
                currentPage === item.id
                  ? 'bg-primary-600 border-r-4 border-primary-400'
                  : 'hover:bg-slate-700/50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="absolute bottom-6 left-0 right-0 px-6">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
