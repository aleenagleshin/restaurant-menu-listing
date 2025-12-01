
import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { CustomerApp } from './pages/CustomerApp';
import { AdminDashboard } from './pages/AdminDashboard';
import { StorageService } from './services/storage';
import { Button, Card, Input } from './components/SharedComponents';

// Simple Login Page
const AdminLogin = ({ onLogin }: { onLogin: () => void }) => {
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pass === 'admin123') { // Mock password
      onLogin();
      navigate('/admin/dashboard');
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-sm p-8">
        <h2 className="text-2xl font-serif font-bold text-center mb-6">Admin Access</h2>
        <form onSubmit={handleSubmit}>
          <Input 
            label="Password" 
            type="password" 
            value={pass} 
            onChange={(e: any) => {setPass(e.target.value); setError(false);}} 
          />
          {error && <p className="text-red-500 text-sm mb-4">Incorrect password (try 'admin123')</p>}
          <Button className="w-full">Login</Button>
        </form>
      </Card>
    </div>
  );
};

const AppContent = () => {
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    StorageService.init();
    if (StorageService.getAdminSession()) {
      setIsAdmin(true);
    }
  }, []);

  const handleLogin = () => {
    setIsAdmin(true);
    StorageService.setAdminSession(true);
  };

  const handleLogout = () => {
    StorageService.clearAdminSession();
    // Navigate first
    navigate('/'); 
    // Delay state update slightly to ensure navigation to non-protected route starts
    // before the protected route check logic redirects us to login
    setTimeout(() => {
      setIsAdmin(false);
    }, 100);
  };

  return (
    <Routes>
      {/* Customer Routes */}
      <Route path="/" element={<Navigate to="/menu/default/1" replace />} />
      <Route path="/menu/:restaurantId/:tableId" element={<CustomerApp />} />

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLogin onLogin={handleLogin} />} />
      <Route 
        path="/admin/dashboard" 
        element={isAdmin ? <AdminDashboard onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />} 
      />
      
      {/* Fallback */}
      <Route path="*" element={<Navigate to="/menu/default/1" replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <HashRouter>
      <AppContent />
    </HashRouter>
  );
};

export default App;
