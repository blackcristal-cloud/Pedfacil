import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'sonner';
import { ChefHat } from 'lucide-react';

export default function Login() {
    const { loginWithEmail } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await loginWithEmail(email, password);
            navigate('/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.detail || 'Erro ao entrar');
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
        <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-bone">
            <div className="flex flex-col items-center justify-center p-8 lg:p-16">
                <div className="w-full max-w-md">
                    <Link to="/" className="flex items-center gap-2 mb-12">
                        <div className="w-9 h-9 rounded-lg bg-terracotta grid place-items-center text-white">
                            <ChefHat size={20} />
                        </div>
                        <span className="font-display text-xl">PedFacil</span>
                    </Link>

                    <div className="tag-label">Acessar painel</div>
                    <h1 className="text-4xl font-display tracking-tighter mt-2">Bem-vindo de volta.</h1>
                    <p className="text-mute mt-3">Entre para gerenciar seu restaurante.</p>

                    <button
                        onClick={handleGoogle}
                        data-testid="login-google-btn"
                        className="mt-8 w-full border border-stone bg-white hover:bg-bone py-3 rounded-full font-medium text-sm flex items-center justify-center gap-2 transition"
                    >
                        <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                        Continuar com Google
                    </button>

                    <div className="flex items-center gap-3 my-8">
                        <div className="h-px flex-1 bg-stone" />
                        <span className="tag-label">ou</span>
                        <div className="h-px flex-1 bg-stone" />
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="tag-label block mb-2">Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                data-testid="login-email-input"
                                className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm"
                                placeholder="voce@restaurante.com"
                            />
                        </div>
                        <div>
                            <label className="tag-label block mb-2">Senha</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                data-testid="login-password-input"
                                className="w-full border border-stone bg-white px-4 py-3 rounded-lg text-sm"
                                placeholder="••••••••"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            data-testid="login-submit-btn"
                            className="btn-primary w-full py-3 rounded-full font-semibold text-sm disabled:opacity-60"
                        >
                            {loading ? 'Entrando...' : 'Entrar no painel'}
                        </button>
                    </form>

                    <p className="text-sm text-mute mt-6 text-center">
                        Novo por aqui? <Link to="/cadastro" data-testid="link-signup" className="text-terracotta font-medium">Criar conta</Link>
                    </p>
                </div>
            </div>

            <div className="hidden lg:block relative overflow-hidden">
                <img
                    src="https://images.pexels.com/photos/12935057/pexels-photo-12935057.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                    alt="Chef gerenciando pedidos"
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
                <div className="absolute bottom-12 left-12 right-12 text-white">
                    <div className="tag-label" style={{ color: '#E05A3D' }}>PedFacil · v3.0</div>
                    <h2 className="font-display text-4xl mt-3 leading-tight">Cada pedido importa. Cada segundo conta.</h2>
                </div>
            </div>
        </div>
    );
}
