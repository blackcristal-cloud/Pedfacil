import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AuthCallback from './pages/AuthCallback';
import Dashboard from './pages/Dashboard';
import Menu from './pages/Menu';
import Fees from './pages/Fees';
import Simulator from './pages/Simulator';
import Orders from './pages/Orders';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import Webhooks from './pages/Webhooks';
import ProtectedLayout from './components/ProtectedLayout';

function AppRouter() {
    const location = useLocation();
    // Synchronous fragment check - prevents race conditions with AuthProvider
    if (location.hash?.includes('session_id=')) {
        return <AuthCallback />;
    }
    return (
        <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Signup />} />
            <Route element={<ProtectedLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/cardapio" element={<Menu />} />
                <Route path="/taxas" element={<Fees />} />
                <Route path="/simulador" element={<Simulator />} />
                <Route path="/pedidos" element={<Orders />} />
                <Route path="/alertas" element={<Alerts />} />
                <Route path="/config" element={<Settings />} />
                <Route path="/webhooks" element={<Webhooks />} />
            </Route>
        </Routes>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRouter />
                <Toaster position="top-right" richColors />
            </BrowserRouter>
        </AuthProvider>
    );
}
