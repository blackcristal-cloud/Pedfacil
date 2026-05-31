import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles, ShieldCheck, Zap, MessageSquare, Layers, Bot } from 'lucide-react';

const hero = "https://static.prod-images.emergentagent.com/jobs/faf1be5c-d9d4-49f2-881c-b458706a1d94/images/b65d66edb38ff5f18fc2d507390dfb2f8f7ca48562cfe414e6b85603b2146cf3.png";
const chatImg = "https://static.prod-images.emergentagent.com/jobs/faf1be5c-d9d4-49f2-881c-b458706a1d94/images/8c62df88a374fd9ad536d4d2433c63c7114d05ce3e93b2b3b3ffbe89be4e9ead.png";
const sponsors = "https://static.prod-images.emergentagent.com/jobs/faf1be5c-d9d4-49f2-881c-b458706a1d94/images/a481ea9825c19e92aa18eecda3edd711ddc81ac1367889e6b0a869e95d07d36b.png";

export default function Landing() {
    return (
        <div className="min-h-screen bg-bone text-ink">
            {/* Sticky nav */}
            <header className="sticky top-0 z-40 glass border-b border-stone/60">
                <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-md bg-terracotta grid place-items-center text-white text-sm font-bold">P</div>
                        <span className="font-display text-lg tracking-tight">PedFacil</span>
                    </div>
                    <nav className="hidden md:flex items-center gap-8 text-sm text-mute">
                        <a href="#features" className="hover:text-ink">Recursos</a>
                        <a href="#canais" className="hover:text-ink">Canais</a>
                        <a href="#planos" className="hover:text-ink">Planos</a>
                    </nav>
                    <div className="flex items-center gap-3">
                        <Link to="/login" data-testid="nav-login" className="text-sm font-medium text-mute hover:text-ink">Entrar</Link>
                        <Link to="/cadastro" data-testid="nav-signup" className="btn-primary text-sm font-medium px-4 py-2 rounded-full">
                            Começar grátis
                        </Link>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="max-w-7xl mx-auto px-6 pt-16 pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
                    <div className="lg:col-span-7">
                        <div className="tag-label mb-6">Versão 3.0 · Production-ready</div>
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display leading-[1.02] tracking-tighter">
                            O motor de IA que <span className="text-terracotta">orquestra</span> o atendimento do seu restaurante.
                        </h1>
                        <p className="mt-8 text-lg text-mute max-w-2xl leading-relaxed">
                            Multi-tenant, multi-canal e à prova de fraude. WhatsApp, Instagram e iFood conectados num agente IA que conhece o seu cardápio, suas taxas e fecha pedidos com precisão cirúrgica.
                        </p>
                        <div className="mt-10 flex flex-wrap items-center gap-4">
                            <Link to="/cadastro" data-testid="hero-cta-signup" className="btn-primary px-6 py-3.5 rounded-full text-sm font-semibold inline-flex items-center gap-2">
                                Criar conta do restaurante <ArrowUpRight size={16} />
                            </Link>
                            <Link to="/login" data-testid="hero-cta-login" className="px-6 py-3.5 rounded-full text-sm font-semibold border border-ink/15 hover:border-ink/40 inline-flex items-center gap-2">
                                Já tenho conta
                            </Link>
                        </div>
                        <div className="mt-12 flex flex-wrap gap-8 text-sm text-mute">
                            <div><b className="text-ink">10 seg</b> · resposta média do agente</div>
                            <div><b className="text-ink">99,8%</b> · pedidos sem erro de cardápio</div>
                            <div><b className="text-ink">3 canais</b> · WhatsApp · Instagram · iFood</div>
                        </div>
                    </div>
                    <div className="lg:col-span-5 relative">
                        <img src={hero} alt="Cozinha moderna" className="rounded-2xl shadow-soft w-full object-cover aspect-[4/5]" />
                        <div className="absolute -bottom-6 -left-6 glass rounded-xl p-4 w-64 shadow-soft">
                            <div className="tag-label">Agente · WhatsApp</div>
                            <div className="text-sm mt-2 text-ink"><b>Total: R$ 47,80</b> · forma de pagamento?</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Trust band */}
            <section className="border-y border-stone bg-white py-10">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="tag-label text-center mb-6">Operadoras integradas</div>
                    <img src={sponsors} alt="Integrações" className="mx-auto opacity-70 max-h-16 object-contain" />
                </div>
            </section>

            {/* Features bento */}
            <section id="features" className="max-w-7xl mx-auto px-6 py-24">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    <div className="md:col-span-7 bg-white border border-stone rounded-2xl p-10 shadow-soft">
                        <div className="tag-label">Camada 1 · Validação</div>
                        <h2 className="text-3xl md:text-4xl font-display mt-3 tracking-tight">Dupla validação de segurança em toda requisição.</h2>
                        <p className="text-mute mt-4 max-w-xl">ID + CNPJ injetados dinamicamente, status de assinatura verificado antes de qualquer resposta. Inadimplência? Trava imediata.</p>
                        <div className="mt-8 grid grid-cols-3 gap-4">
                            {[
                                { icon: ShieldCheck, label: 'Anti-fraude' },
                                { icon: Layers, label: 'Multi-tenant' },
                                { icon: Zap, label: 'Trava cobrança' },
                            ].map(({ icon: I, label }) => (
                                <div key={label} className="border border-stone rounded-xl p-4 bg-bone">
                                    <I size={18} className="text-terracotta" />
                                    <div className="text-sm font-medium mt-2">{label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="md:col-span-5 bg-ink text-white rounded-2xl p-10 relative overflow-hidden grain">
                        <div className="tag-label" style={{ color: '#a8a6a0' }}>Camada 2 · Comportamento</div>
                        <h3 className="text-2xl md:text-3xl font-display mt-3 leading-tight">Adaptativo por canal de entrada.</h3>
                        <p className="text-white/70 mt-4">WhatsApp foca em fechamento ágil. Instagram, em respostas curtas. iFood entra direto no Modo Sincrede via webhook.</p>
                        <div className="mt-8 flex gap-2 text-xs">
                            <span className="px-3 py-1 bg-white/10 rounded-full">WhatsApp</span>
                            <span className="px-3 py-1 bg-white/10 rounded-full">Instagram</span>
                            <span className="px-3 py-1 bg-white/10 rounded-full">iFood Webhook</span>
                        </div>
                    </div>

                    <div className="md:col-span-4 bg-white border border-stone rounded-2xl p-8 shadow-soft">
                        <Bot size={24} className="text-forest" />
                        <h4 className="font-display text-xl mt-4">Modo Sincrede</h4>
                        <p className="text-mute text-sm mt-2">Pedidos do iFood entram automaticamente, com cruzamento de taxas e alerta no WhatsApp do gerente.</p>
                    </div>

                    <div className="md:col-span-4 bg-white border border-stone rounded-2xl p-8 shadow-soft">
                        <MessageSquare size={24} className="text-terracotta" />
                        <h4 className="font-display text-xl mt-4">Fluxo guiado</h4>
                        <p className="text-mute text-sm mt-2">Coleta sequencial: número do prato, alterações, observações, CPF, endereço, pagamento e troco.</p>
                    </div>

                    <div className="md:col-span-4 bg-forest text-white rounded-2xl p-8 shadow-soft">
                        <Sparkles size={24} />
                        <h4 className="font-display text-xl mt-4">Gemini 3 Flash</h4>
                        <p className="text-white/80 text-sm mt-2">Motor de IA otimizado para conversação rápida em português, com saídas estruturadas em JSON para automação.</p>
                    </div>
                </div>
            </section>

            {/* Chat preview */}
            <section id="canais" className="max-w-7xl mx-auto px-6 pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div className="lg:col-span-5">
                        <div className="tag-label mb-4">Simulador embutido</div>
                        <h2 className="text-4xl md:text-5xl font-display tracking-tighter">Teste seu agente antes do primeiro cliente.</h2>
                        <p className="text-mute mt-5">Canvas conversacional dentro do painel. Escolha o canal, dispare a mensagem, veja a resposta e o JSON estruturado pronto pra automação.</p>
                    </div>
                    <div className="lg:col-span-7 relative">
                        <img src={chatImg} alt="Simulador" className="rounded-2xl w-full" />
                    </div>
                </div>
            </section>

            {/* Pricing */}
            <section id="planos" className="bg-white border-t border-stone py-24">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center max-w-2xl mx-auto">
                        <div className="tag-label">Planos</div>
                        <h2 className="text-4xl md:text-5xl font-display tracking-tighter mt-3">Comece hoje, escale amanhã.</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                        {[
                            { name: 'Bistrô', price: 'R$ 197', desc: 'WhatsApp + simulador', features: ['1 canal', '500 conversas/mês', 'Cardápio CSV'] },
                            { name: 'Casa Cheia', price: 'R$ 397', desc: 'WhatsApp + Instagram', features: ['2 canais', '2.000 conversas', 'Anti-fraude', 'Dashboard'], featured: true },
                            { name: 'Império', price: 'R$ 897', desc: 'Tudo incluso + iFood', features: ['3 canais', 'Ilimitado', 'Modo Sincrede', 'Suporte 24/7'] },
                        ].map((p) => (
                            <div key={p.name} className={`rounded-2xl p-8 ${p.featured ? 'bg-ink text-white' : 'bg-bone border border-stone'}`}>
                                <div className="tag-label" style={p.featured ? { color: '#E05A3D' } : {}}>{p.name}</div>
                                <div className="font-display text-4xl mt-3">{p.price}<span className="text-base font-sans text-mute">/mês</span></div>
                                <div className={`text-sm mt-2 ${p.featured ? 'text-white/70' : 'text-mute'}`}>{p.desc}</div>
                                <ul className={`mt-6 space-y-2 text-sm ${p.featured ? 'text-white/90' : 'text-ink'}`}>
                                    {p.features.map((f) => <li key={f}>· {f}</li>)}
                                </ul>
                                <Link to="/cadastro" data-testid={`plan-${p.name.toLowerCase().replace(/\s+/g, '-')}-cta`} className={`mt-8 block text-center px-5 py-3 rounded-full text-sm font-semibold ${p.featured ? 'bg-terracotta text-white' : 'btn-primary'}`}>
                                    Começar
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="border-t border-stone py-10 text-center text-sm text-mute">
                © 2026 PedFacil · Motor IA para restaurantes
            </footer>
        </div>
    );
}
