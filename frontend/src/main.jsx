import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './styles.css';
import { AuthProvider, useAuth } from './auth.jsx';
import { ErrorBoundary, LoadingScreen, ToastProvider } from './components.jsx';
import { AdminOverview, AuthPage, DriverBookings, DriverDiscover, DriverVehicles, Landing, NotFound, OperatorAnalytics, OperatorFacilities, OperatorOperations, OperatorOverview, PendingApproval, SettingsPage, Unauthorized } from './pages.jsx';

function Protected({ children, role }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/unauthorized" replace />;
  if (user.role === 'operator' && user.operatorApprovalStatus !== 'approved' && role === 'operator') return <PendingApproval />;
  return children;
}

function ThemeInitializer() { useEffect(() => { document.documentElement.dataset.theme = localStorage.getItem('parksync_theme') === 'dark' ? 'dark' : 'light'; }, []); return null; }

function App() { return <ErrorBoundary><BrowserRouter><ThemeInitializer /><AuthProvider><ToastProvider><Routes><Route path="/" element={<Landing />} /><Route path="/login" element={<AuthPage />} /><Route path="/register" element={<AuthPage register />} /><Route path="/unauthorized" element={<Unauthorized />} /><Route path="/app/driver" element={<Protected role="driver"><DriverDiscover /></Protected>} /><Route path="/app/driver/bookings" element={<Protected role="driver"><DriverBookings /></Protected>} /><Route path="/app/driver/vehicles" element={<Protected role="driver"><DriverVehicles /></Protected>} /><Route path="/app/operator" element={<Protected role="operator"><OperatorOverview /></Protected>} /><Route path="/app/operator/facilities" element={<Protected role="operator"><OperatorFacilities /></Protected>} /><Route path="/app/operator/operations" element={<Protected role="operator"><OperatorOperations /></Protected>} /><Route path="/app/operator/analytics" element={<Protected role="operator"><OperatorAnalytics /></Protected>} /><Route path="/app/admin" element={<Protected role="administrator"><AdminOverview /></Protected>} /><Route path="/app/settings" element={<Protected><SettingsPage /></Protected>} /><Route path="*" element={<NotFound />} /></Routes></ToastProvider></AuthProvider></BrowserRouter></ErrorBoundary>; }

createRoot(document.getElementById('root')).render(<App />);

