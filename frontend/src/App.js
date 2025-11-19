import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import InputData from './pages/InputData';
import Perhitungan from './pages/Perhitungan';
import ManajemenData from './pages/ManajemenData';
import UserSettings from './pages/UserSettings';
import { Toaster } from './components/ui/sonner';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Setup axios interceptor for auth
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  const verifyToken = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
      localStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('token', userData.token);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-emerald-50 to-cyan-50">
        <div className="text-xl text-emerald-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              user ? <Navigate to="/dashboard" /> : <LandingPage onLogin={handleLogin} />
            }
          />
          <Route
            path="/dashboard"
            element={
              user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/" />
            }
          />
          <Route
            path="/input-data"
            element={
              user ? <InputData user={user} onLogout={handleLogout} /> : <Navigate to="/" />
            }
          />
          <Route
            path="/perhitungan"
            element={
              user ? <Perhitungan user={user} onLogout={handleLogout} /> : <Navigate to="/" />
            }
          />
          <Route
            path="/manajemen-data"
            element={
              user ? <ManajemenData user={user} onLogout={handleLogout} /> : <Navigate to="/" />
            }
          />
          <Route
            path="/settings"
            element={
              user ? <UserSettings user={user} onLogout={handleLogout} /> : <Navigate to="/" />
            }
          />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default App;
