import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = useCallback(async () => {
        try {
            const { data } = await api.get('/auth/me');
            setUser(data);
        } catch (e) {
            console.debug('Auth check failed:', e?.response?.status);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // CRITICAL: If returning from OAuth callback, skip the /me check.
        // AuthCallback will exchange the session_id and establish the session first.
        if (window.location.hash?.includes('session_id=')) {
            setLoading(false);
            return;
        }
        checkAuth();
    }, [checkAuth]);

    const loginWithEmail = useCallback(async (email, password) => {
        const { data } = await api.post('/auth/login', { email, password });
        localStorage.setItem('pedfacil_token', data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const signupWithEmail = useCallback(async (payload) => {
        const { data } = await api.post('/auth/signup', payload);
        localStorage.setItem('pedfacil_token', data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } catch (e) {
            console.debug('Logout request failed (continuing):', e?.message);
        }
        localStorage.removeItem('pedfacil_token');
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, setUser, loading, loginWithEmail, signupWithEmail, logout, checkAuth }),
        [user, loading, loginWithEmail, signupWithEmail, logout, checkAuth],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
