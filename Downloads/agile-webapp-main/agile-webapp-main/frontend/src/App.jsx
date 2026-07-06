import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Enseignants from './pages/Enseignants';
import Etudiants from './pages/Etudiants';
import Classes from './pages/Classes';
import Matieres from './pages/Matieres';
import Layout from './components/Layout';

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<Dashboard />} />
            <Route path="enseignants" element={
              <ProtectedRoute roles={['administrateur']}>
                <Enseignants />
              </ProtectedRoute>
            } />
            <Route path="etudiants" element={
              <ProtectedRoute roles={['administrateur']}>
                <Etudiants />
              </ProtectedRoute>
            } />
            <Route path="classes" element={
              <ProtectedRoute roles={['administrateur']}>
                <Classes />
              </ProtectedRoute>
            } />
            <Route path="matieres" element={
              <ProtectedRoute roles={['administrateur']}>
                <Matieres />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
