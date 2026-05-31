import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShoppingBag, ShieldAlert, TrendingUp, MessagesSquare } from 'lucide-react';

const PageHeader = ({ title, subtitle, actions }) => (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
            <div className="tag-label">{subtitle}</div>
            <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">{title}</h1>
        </div>
        {actions}
    </div>
);

const Stat = ({ label, value, hint, accent }) => (
    <div className="bg-white border border-stone rounded-2xl p-6">
        <div className="tag-label">{label}</div>
        <div className={`mt-3 font-display text-4xl tracking-tighter ${accent || ''}`} data-testid={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}>{value}</div>
        {hint && <div className="text-xs text-mute mt-2">{hint}</div>}
    </div>
);

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [restaurant, setRestaurant] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const [s, r] = await Promise.all([api.get('/dashboard/stats'), api.get('/restaurant')]);
                setStats(s.data);
                setRestaurant(r.data);
            } catch (e) {
                console.error(e);
            }
        })();
    }, []);

    return (
        <div className="p-8 lg:p-12">
            <PageHeader
                title="Painel Operacional"
                subtitle={restaurant ? restaurant.nome : 'Carregando...'}
                actions={
                    <Link to="/simulador" data-testid="dashboard-cta-simular" className="btn-primary px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2">
                        Testar agente <ArrowUpRight size={16} />
                    </Link>
                }
            />

            {restaurant?.status_assinatura === 'inadimplente' && (
                <div className="bg-destructive/10 border border-destructive/30 text-destructive rounded-xl p-4 mb-6">
                    <b>Atenção:</b> seu sistema está em modo inadimplente. O agente responderá apenas a mensagem padrão de cobrança.
                </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Stat label="Pedidos hoje" value={stats?.pedidos_hoje ?? '–'} hint="Desde 00:00 UTC" />
                <Stat label="Receita hoje" value={stats ? `R$ ${stats.receita_hoje.toFixed(2)}` : '–'} accent="text-terracotta" />
                <Stat label="Ticket médio" value={stats ? `R$ ${stats.ticket_medio.toFixed(2)}` : '–'} />
                <Stat label="Alertas fraude" value={stats?.total_alertas ?? '–'} hint="Total acumulado" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
                <div className="bg-white border border-stone rounded-2xl p-6 lg:col-span-2">
                    <div className="tag-label">Pedidos por canal</div>
                    <div className="mt-6 space-y-3">
                        {stats && Object.entries(stats.por_canal).map(([canal, count]) => {
                            const total = Object.values(stats.por_canal).reduce((a, b) => a + b, 0) || 1;
                            const pct = (count / total) * 100;
                            return (
                                <div key={canal}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="capitalize font-medium">{canal}</span>
                                        <span className="text-mute">{count} pedidos</span>
                                    </div>
                                    <div className="h-2 bg-stone rounded-full overflow-hidden">
                                        <div className="h-full bg-terracotta" style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-ink text-white rounded-2xl p-6 grain relative">
                    <div className="tag-label" style={{ color: '#a8a6a0' }}>Acesso rápido</div>
                    <div className="mt-6 grid grid-cols-2 gap-3">
                        <Link to="/cardapio" data-testid="quick-cardapio" className="bg-white/10 hover:bg-white/15 rounded-xl p-3 transition">
                            <ShoppingBag size={18} className="text-terracotta" />
                            <div className="text-sm font-medium mt-2">Cardápio</div>
                        </Link>
                        <Link to="/pedidos" data-testid="quick-pedidos" className="bg-white/10 hover:bg-white/15 rounded-xl p-3 transition">
                            <TrendingUp size={18} className="text-terracotta" />
                            <div className="text-sm font-medium mt-2">Pedidos</div>
                        </Link>
                        <Link to="/alertas" data-testid="quick-alertas" className="bg-white/10 hover:bg-white/15 rounded-xl p-3 transition">
                            <ShieldAlert size={18} className="text-terracotta" />
                            <div className="text-sm font-medium mt-2">Alertas</div>
                        </Link>
                        <Link to="/simulador" data-testid="quick-simulador" className="bg-white/10 hover:bg-white/15 rounded-xl p-3 transition">
                            <MessagesSquare size={18} className="text-terracotta" />
                            <div className="text-sm font-medium mt-2">Simular</div>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
