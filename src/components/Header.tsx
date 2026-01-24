import React, { useState } from 'react';
import { Bell, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Header: React.FC = () => {
  const { darkMode, toggleDarkMode, notifications, markNotificationAsRead } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="bg-white dark:bg-slate-800 shadow-md px-8 py-4 flex items-center justify-between">
      <div>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
          مرحباً بك في منصة إنجاز
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          إدارة المهام والحوادث المرورية
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-yellow-500" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -left-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute left-0 mt-2 w-80 bg-white dark:bg-slate-700 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-600 z-50">
              <div className="p-4 border-b border-slate-200 dark:border-slate-600 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 dark:text-white">الإشعارات</h3>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-8 text-center text-slate-500 dark:text-slate-400">
                    لا توجد إشعارات
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <div
                      key={notification.id}
                      onClick={() => markNotificationAsRead(notification.id)}
                      className={`p-4 border-b border-slate-100 dark:border-slate-600 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors ${
                        !notification.read ? 'bg-blue-50 dark:bg-slate-600/50' : ''
                      }`}
                    >
                      <h4 className="font-semibold text-slate-800 dark:text-white mb-1">
                        {notification.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        {notification.message}
                      </p>
                      <span className="text-xs text-slate-500 dark:text-slate-400 mt-2 block">
                        {new Date(notification.createdAt).toLocaleDateString('ar-SA')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
