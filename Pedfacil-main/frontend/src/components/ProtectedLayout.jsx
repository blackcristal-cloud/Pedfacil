import React, { useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    LayoutDashboard, UtensilsCrossed, MapPin, MessagesSquare,
    ShoppingBag, ShieldAlert, Settings as SettingsIcon, Webhook,
    LogOut, ChefHat,
} from 'lucide-react';

const NavItem = ({ to, icon: Icon, label, testid }) => (
    <NavLink
        to={to}
        data-testid={testid}
        className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                    ? 'bg-terracotta text-white'
                    : 'text-ink hover:bg-stone/60'
            }`
        }
    >
        <Icon size={18} />
        <span className="font-medium">{label}</span>
    </NavLink>
);

export default function ProtectedLayout() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login', { replace: true });
        }
    }, [user, loading, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-bone">
                <div className="tag-label">Carregando...</div>
            </div>
        );
    }
    if (!user) return null;

    return (
        <div className="min-h-screen bg-bone flex">
            {/* Sidebar */}
            <aside className="w-64 border-r border-stone bg-white flex flex-col py-6 px-4 sticky top-0 h-screen" data-testid="sidebar">
                <div className="flex items-center gap-2 px-2 mb-8">
                    <div className="w-9 h-9 rounded-lg bg-terracotta grid place-items-center text-white">
                        <ChefHat size={20} />
                    </div>
                    <div>
                        <div className="font-display text-lg leading-none">PedFacil</div>
                        <div className="text-[10px] tracking-[0.2em] uppercase text-mute mt-1">v3.0 · estável</div>
                    </div>
                </div>

                <nav className="flex flex-col gap-1 flex-1">
                    <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" testid="nav-dashboard" />
                    <NavItem to="/simulador" icon={MessagesSquare} label="Simulador IA" testid="nav-simulador" />
                    <NavItem to="/cardapio" icon={UtensilsCrossed} label="Cardápio" testid="nav-cardapio" />
                    <NavItem to="/taxas" icon={MapPin} label="Taxas & iFood" testid="nav-taxas" />
                    <NavItem to="/pedidos" icon={ShoppingBag} label="Pedidos" testid="nav-pedidos" />
                    <NavItem to="/alertas" icon={ShieldAlert} label="Alertas Fraude" testid="nav-alertas" />
                    <NavItem to="/webhooks" icon={Webhook} label="Webhooks" testid="nav-webhooks" />
                    <NavItem to="/config" icon={SettingsIcon} label="Configurações" testid="nav-config" />
                </nav>

                <div className="mt-4 border-t border-stone pt-4">
                    <div className="px-2 mb-3">
                        <div className="text-xs text-mute truncate" data-testid="user-email">{user.email}</div>
                        <div className="text-sm font-medium truncate">{user.name}</div>
                    </div>
                    <button
                        onClick={logout}
                        data-testid="logout-button"
                        className="flex items-center gap-2 px-2 py-2 text-sm text-mute hover:text-ink w-full rounded-md hover:bg-stone/40 transition"
                    >
                        <LogOut size={16} /> Sair
                    </button>
                </div>
            </aside>

            <main className="flex-1 min-w-0">
                <Outlet />
            </main>
        </div>
    );
}
