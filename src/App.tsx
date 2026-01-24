import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Accidents from './pages/Accidents';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

const App: React.FC = () => {
  const { isAuthenticated } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'tasks':
        return <Tasks />;
      case 'accidents':
        return <Accidents />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      
      <div className="mr-64">
        <Header />
        
        <main className="p-8">
          {renderPage()}
        </main>
      </div>
    </div>
  );
};

export default App;
