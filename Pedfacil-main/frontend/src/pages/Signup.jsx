import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { ChefHat } from 'lucide-react';

export default function Signup() {
    const { signupWithEmail } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '', email: '', password: '', nome_restaurante: '', cnpj: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await signupWithEmail(form);
            toast.success('Conta criada! Bem-vindo ao PedFacil.');
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Erro ao criar conta');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogle = () => {
        // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
        const redirectUrl = window.location.origin + '/dashboard';
        window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-bone p-6">
            <div className="w-full max-w-2xl bg-white border border-stone rounded-2xl p-10 shadow-soft">
                <Link to="/" className="flex items-center gap-2 mb-8">
                    <div className="w-9 h-9 rounded-lg bg-terracotta grid place-items-center text-white">
                        <ChefHat size={20} />
                    </div>
                    <span className="font-display text-xl">PedFacil</span>
                </Link>

                <div className="tag-label">Novo restaurante</div>
                <h1 className="text-4xl font-display tracking-tighter mt-2">Crie sua conta.</h1>
                <p className="text-mute mt-2">Comece a automatizar o atendimento em minutos.</p>

                <button
                    onClick={handleGoogle}
                    data-testid="signup-google-btn"
                    className="mt-6 w-full border border-stone bg-white hover:bg-bone py-3 rounded-full font-medium text-sm flex items-center justify-center gap-2"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                    Continuar com Google
                </button>

                <div className="flex items-center gap-3 my-6">
                    <div className="h-px flex-1 bg-stone" />
                    <span className="tag-label">ou</span>
                    <div className="h-px flex-1 bg-stone" />
                </div>

                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                        <label className="tag-label block mb-2">Seu nome</label>
                        <input required value={form.name} onChange={handleChange('name')} data-testid="signup-name-input" className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="tag-label block mb-2">Nome do restaurante</label>
                        <input required value={form.nome_restaurante} onChange={handleChange('nome_restaurante')} data-testid="signup-restaurant-input" className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="tag-label block mb-2">CNPJ</label>
                        <input required value={form.cnpj} onChange={handleChange('cnpj')} data-testid="signup-cnpj-input" placeholder="00.000.000/0000-00" className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="tag-label block mb-2">Email</label>
                        <input type="email" required value={form.email} onChange={handleChange('email')} data-testid="signup-email-input" className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm" />
                    </div>
                    <div>
                        <label className="tag-label block mb-2">Senha</label>
                        <input type="password" required minLength={6} value={form.password} onChange={handleChange('password')} data-testid="signup-password-input" className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm" />
                    </div>
                    <button type="submit" disabled={loading} data-testid="signup-submit-btn" className="btn-primary sm:col-span-2 py-3 rounded-full font-semibold text-sm disabled:opacity-60">
                        {loading ? 'Criando...' : 'Criar conta e entrar'}
                    </button>
                </form>

                <p className="text-sm text-mute mt-6 text-center">
                    Já tem conta? <Link to="/login" data-testid="link-login" className="text-terracotta font-medium">Entrar</Link>
                </p>
            </div>
        </div>
    );
}
