import React, { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { Send, RotateCcw, Smartphone, Instagram, Utensils } from 'lucide-react';

const CHANNELS = [
    { id: 'whatsapp', label: 'WhatsApp', icon: Smartphone },
    { id: 'instagram', label: 'Instagram', icon: Instagram },
    { id: 'ifood_webhook', label: 'iFood Webhook', icon: Utensils },
];

const SAMPLES = {
    whatsapp: 'Oi! Quero o prato 01 com bacon extra, sem cebola.',
    instagram: 'oi, queria o 02',
    ifood_webhook: '{"orderId":"IF-9921","customer":{"name":"João Silva"},"items":[{"name":"Hambúrguer","qty":1,"price":29.90}],"total":29.90}',
};

export default function Simulator() {
    const [canal, setCanal] = useState('whatsapp');
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [sessionId, setSessionId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [lastTag, setLastTag] = useState(null);
    const endRef = useRef();

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, loading]);

    const send = async (e) => {
        e?.preventDefault();
        if (!input.trim() || loading) return;
        const text = input;
        setInput('');
        const userMsg = { id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role: 'user', content: text };
        setMessages((m) => [...m, userMsg]);
        setLoading(true);
        try {
            const { data } = await api.post('/agent/simulate', {
                canal, mensagem: text, session_id: sessionId,
            });
            setSessionId(data.session_id);
            setMessages((m) => [...m, {
                id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                role: 'assistant',
                content: data.resposta,
                tag: data.tag_detectada,
                order_id: data.order_id,
                alert_id: data.alert_id,
            }]);
            if (data.tag_detectada) {
                setLastTag(data.tag_detectada);
                if (data.tag_detectada === 'PRODUCAO_PEDIDO') toast.success('Pedido finalizado e registrado!');
                if (data.tag_detectada === 'ALERTA_FRAUDE') toast.warning('Alerta de fraude registrado.');
                if (data.tag_detectada === 'INTEGRACAO_IFOOD') toast.success('Pedido iFood integrado!');
            }
        } catch (e) {
            toast.error(e.response?.data?.detail || 'Erro ao chamar o agente');
        } finally {
            setLoading(false);
        }
    };

    const reset = () => {
        setMessages([]); setSessionId(null); setLastTag(null);
    };

    const loadSample = () => setInput(SAMPLES[canal] || '');

    return (
        <div className="p-8 lg:p-12 min-h-screen">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <div className="tag-label">Simulador IA · Gemini 3 Flash</div>
                    <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Teste o agente em tempo real.</h1>
                    <p className="text-mute mt-2 text-sm">Selecione o canal, envie uma mensagem e veja o agente seguir o fluxo de coleta + emitir tags JSON.</p>
                </div>
                <button onClick={reset} data-testid="simulator-reset-btn" className="border border-stone bg-white px-4 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 hover:bg-bone">
                    <RotateCcw size={14} /> Nova conversa
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Chat panel */}
                <div className="lg:col-span-2 relative">
                    <div className="rounded-2xl border border-stone bg-gradient-to-br from-bone to-white shadow-soft overflow-hidden flex flex-col min-h-[600px]">
                        <div className="px-5 py-4 border-b border-stone flex items-center justify-between bg-white">
                            <div className="flex gap-2">
                                {CHANNELS.map(({ id, label, icon: I }) => (
                                    <button
                                        key={id}
                                        onClick={() => setCanal(id)}
                                        data-testid={`channel-${id}-btn`}
                                        className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition ${canal === id ? 'bg-terracotta text-white' : 'bg-stone/40 text-mute hover:bg-stone'}`}
                                    >
                                        <I size={12} /> {label}
                                    </button>
                                ))}
                            </div>
                            <div className="text-xs text-mute font-mono" data-testid="simulator-session-id">{sessionId ? `sess: ${sessionId.slice(-8)}` : 'nova sessão'}</div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-4" data-testid="chat-messages">
                            {messages.length === 0 && (
                                <div className="text-center text-mute text-sm py-16">
                                    Comece a conversa enviando uma mensagem.
                                    <div className="mt-4">
                                        <button onClick={loadSample} className="text-terracotta text-xs underline">Carregar exemplo</button>
                                    </div>
                                </div>
                            )}
                            {messages.map((m) => (
                                <div key={m.id} className={`flex fade-up ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[80%] px-4 py-3 text-sm ${m.role === 'user' ? 'bubble-user' : 'bubble-bot'}`}>
                                        <div className="whitespace-pre-wrap">{renderBold(m.content)}</div>
                                        {m.tag && (
                                            <div className="mt-2 text-[10px] tracking-[0.2em] uppercase opacity-80">
                                                tag · {m.tag}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bubble-bot px-4 py-3 text-sm">
                                        <span className="inline-block w-2 h-2 rounded-full bg-white/80 animate-pulse mr-1" />
                                        <span className="inline-block w-2 h-2 rounded-full bg-white/80 animate-pulse mr-1" style={{ animationDelay: '0.15s' }} />
                                        <span className="inline-block w-2 h-2 rounded-full bg-white/80 animate-pulse" style={{ animationDelay: '0.3s' }} />
                                    </div>
                                </div>
                            )}
                            <div ref={endRef} />
                        </div>

                        <form onSubmit={send} className="border-t border-stone bg-white p-3 flex gap-2">
                            <input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={canal === 'ifood_webhook' ? 'Cole o JSON bruto do iFood...' : 'Digite a mensagem do cliente...'}
                                data-testid="chat-input"
                                className="flex-1 border border-stone rounded-full px-4 py-2.5 text-sm bg-bone focus:bg-white"
                            />
                            <button type="submit" disabled={loading} data-testid="chat-send-btn" className="btn-primary px-5 rounded-full flex items-center gap-1 disabled:opacity-50">
                                <Send size={14} />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Side context */}
                <div className="space-y-4">
                    <div className="bg-white border border-stone rounded-2xl p-5">
                        <div className="tag-label">Canal ativo</div>
                        <div className="font-display text-2xl capitalize mt-2">{CHANNELS.find(c => c.id === canal)?.label}</div>
                        <p className="text-mute text-xs mt-3">
                            {canal === 'whatsapp' && 'Foco em fechamento ágil. Negrito em totais e preços.'}
                            {canal === 'instagram' && 'Respostas curtas e dinâmicas.'}
                            {canal === 'ifood_webhook' && 'Modo Sincrede: pula o diálogo, gera direto o JSON estruturado.'}
                        </p>
                    </div>

                    <div className="bg-ink text-white rounded-2xl p-5 grain">
                        <div className="tag-label" style={{ color: '#a8a6a0' }}>Última tag detectada</div>
                        <div className="font-display text-xl mt-2" data-testid="last-tag">
                            {lastTag || '—'}
                        </div>
                        <p className="text-white/70 text-xs mt-3">
                            Tags possíveis: PRODUCAO_PEDIDO · INTEGRACAO_IFOOD · ALERTA_FRAUDE
                        </p>
                    </div>

                    <div className="bg-white border border-stone rounded-2xl p-5">
                        <div className="tag-label">Dicas de teste</div>
                        <ul className="text-xs text-mute mt-3 space-y-2">
                            <li>· Tente alterar o preço de um prato → dispara alerta fraude</li>
                            <li>· Use canal iFood com JSON bruto → modo Sincrede</li>
                            <li>· Marque "inadimplente" em Config → trava o agente</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

function renderBold(text) {
    if (!text) return null;
    // Safe text rendering: split on **...** and wrap matches in <strong>. No HTML injection.
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={idx}>{part.slice(2, -2)}</strong>;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
}
