import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Task, Accident, Notification } from '../types';

interface AppContextType {
  tasks: Task[];
  accidents: Accident[];
  notifications: Notification[];
  darkMode: boolean;
  isAuthenticated: boolean;
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  addAccident: (accident: Omit<Accident, 'id' | 'createdAt'>) => void;
  updateAccident: (id: string, accident: Partial<Accident>) => void;
  deleteAccident: (id: string) => void;
  markNotificationAsRead: (id: string) => void;
  toggleDarkMode: () => void;
  login: (password: string) => boolean;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEMO_PASSWORD = '123456';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [accidents, setAccidents] = useState<Accident[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const storedTasks = localStorage.getItem('tasks');
    const storedAccidents = localStorage.getItem('accidents');
    const storedNotifications = localStorage.getItem('notifications');
    const storedDarkMode = localStorage.getItem('darkMode');

    if (storedTasks) setTasks(JSON.parse(storedTasks));
    if (storedAccidents) setAccidents(JSON.parse(storedAccidents));
    if (storedNotifications) setNotifications(JSON.parse(storedNotifications));
    if (storedDarkMode) setDarkMode(JSON.parse(storedDarkMode));

    const sampleTasks: Task[] = [
      {
        id: '1',
        subject: 'مراجعة تقارير الحوادث الشهرية',
        reference: 'REF-2024-001',
        referenceDate: '2024-01-15',
        details: 'مراجعة شاملة لجميع تقارير الحوادث المرورية للشهر الماضي',
        assignedTo: 'أحمد محمد',
        deadline: '2024-01-25',
        status: 'in-progress',
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        subject: 'تحديث قاعدة البيانات',
        reference: 'REF-2024-002',
        referenceDate: '2024-01-10',
        details: 'تحديث معلومات السائقين المخالفين',
        assignedTo: 'فاطمة علي',
        deadline: '2024-01-20',
        status: 'overdue',
        createdAt: new Date().toISOString(),
      },
    ];

    const sampleAccidents: Accident[] = [
      {
        id: '1',
        reportNumber: 'ACC-2024-001',
        unit: 'وحدة المرور الرئيسية',
        date: '2024-01-20',
        nature: 'مادية',
        assignedTo: 'محمد حسن',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      {
        id: '2',
        reportNumber: 'ACC-2024-002',
        unit: 'وحدة الطوارئ',
        date: '2024-01-18',
        nature: 'جسدية',
        assignedTo: 'سارة أحمد',
        status: 'in-progress',
        createdAt: new Date().toISOString(),
      },
    ];

    if (!storedTasks) {
      setTasks(sampleTasks);
      localStorage.setItem('tasks', JSON.stringify(sampleTasks));
    }

    if (!storedAccidents) {
      setAccidents(sampleAccidents);
      localStorage.setItem('accidents', JSON.stringify(sampleAccidents));
    }
  }, []);

  useEffect(() => {
    tasks.forEach(task => {
      if (new Date(task.deadline) < new Date() && task.status !== 'completed' && task.status !== 'archived') {
        updateTask(task.id, { status: 'overdue' });
      }
    });
  }, [tasks]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const addTask = (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
  };

  const updateTask = (id: string, updatedData: Partial<Task>) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, ...updatedData } : task
    );
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
  };

  const deleteTask = (id: string) => {
    const updatedTasks = tasks.filter(task => task.id !== id);
    setTasks(updatedTasks);
    localStorage.setItem('tasks', JSON.stringify(updatedTasks));
  };

  const addAccident = (accident: Omit<Accident, 'id' | 'createdAt'>) => {
    const newAccident: Accident = {
      ...accident,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const updatedAccidents = [...accidents, newAccident];
    setAccidents(updatedAccidents);
    localStorage.setItem('accidents', JSON.stringify(updatedAccidents));
  };

  const updateAccident = (id: string, updatedData: Partial<Accident>) => {
    const updatedAccidents = accidents.map(accident =>
      accident.id === id ? { ...accident, ...updatedData } : accident
    );
    setAccidents(updatedAccidents);
    localStorage.setItem('accidents', JSON.stringify(updatedAccidents));
  };

  const deleteAccident = (id: string) => {
    const updatedAccidents = accidents.filter(accident => accident.id !== id);
    setAccidents(updatedAccidents);
    localStorage.setItem('accidents', JSON.stringify(updatedAccidents));
  };

  const markNotificationAsRead = (id: string) => {
    const updatedNotifications = notifications.map(notif =>
      notif.id === id ? { ...notif, read: true } : notif
    );
    setNotifications(updatedNotifications);
    localStorage.setItem('notifications', JSON.stringify(updatedNotifications));
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', JSON.stringify(newDarkMode));
  };

  const login = (password: string) => {
    if (password === DEMO_PASSWORD) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AppContext.Provider
      value={{
        tasks,
        accidents,
        notifications,
        darkMode,
        isAuthenticated,
        addTask,
        updateTask,
        deleteTask,
        addAccident,
        updateAccident,
        deleteAccident,
        markNotificationAsRead,
        toggleDarkMode,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
