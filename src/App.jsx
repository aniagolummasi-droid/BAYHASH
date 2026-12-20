import React from 'react';
import { AuthProvider } from './context/AuthContext.jsx';
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage.jsx';
import AuthPage from './pages/AuthPage.jsx';
import PasswordResetPage from './pages/PasswordResetPage.jsx';
import Dashboard from './dashboard/Dashboard.jsx';
import Admin from './dashboard/Admin.jsx';
import Chat from './components/Chat.jsx';

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage register />} />
        <Route path="/forgot-password" element={<PasswordResetPage />} />
        <Route path="/reset-password" element={<PasswordResetPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Chat />
    </AuthProvider>
  );
}

export default App;
 