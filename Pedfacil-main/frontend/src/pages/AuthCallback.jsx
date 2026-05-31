import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function AuthCallback() {
    const navigate = useNavigate();
    const { setUser } = useAuth();
    const hasProcessed = useRef(false);

    useEffect(() => {
        if (hasProcessed.current) return;
        hasProcessed.current = true;

        const hash = window.location.hash || '';
        const match = hash.match(/session_id=([^&]+)/);
        if (!match) {
            navigate('/login', { replace: true });
            return;
        }
        const sessionId = decodeURIComponent(match[1]);

        (async () => {
            try {
                const { data } = await api.post('/auth/session', { session_id: sessionId });
                if (data.session_token) {
                    localStorage.setItem('pedfacil_token', data.session_token);
                }
                setUser(data.user);
                // Clean URL hash
                window.history.replaceState(null, '', '/dashboard');
                navigate('/dashboard', { replace: true, state: { user: data.user } });
            } catch (e) {
                console.error('Auth callback failed:', e?.response?.data || e?.message || e);
                navigate('/login', { replace: true });
            }
        })();
    }, [navigate, setUser]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-bone">
            <div className="text-center">
                <div className="w-10 h-10 mx-auto rounded-full border-2 border-terracotta border-t-transparent animate-spin" />
                <div className="tag-label mt-4">Autenticando...</div>
            </div>
        </div>
    );
}
