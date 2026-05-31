import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';

const ORIGEM_COLORS = {
    whatsapp: 'bg-forest/10 text-forest',
    instagram: 'bg-terracotta/10 text-terracotta',
    ifood: 'bg-amber-100 text-amber-700',
};

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [filter, setFilter] = useState('all');
    const [selected, setSelected] = useState(null);

    useEffect(() => {
        (async () => {
            const { data } = await api.get('/orders');
            setOrders(data);
        })();
    }, []);

    const filtered = filter === 'all' ? orders : orders.filter(o => o.origem === filter);

    return (
        <div className="p-8 lg:p-12">
            <div className="mb-8">
                <div className="tag-label">Pedidos recebidos</div>
                <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Histórico operacional.</h1>
            </div>

            <div className="flex gap-2 mb-6">
                {['all', 'whatsapp', 'instagram', 'ifood'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        data-testid={`orders-filter-${f}`}
                        className={`text-xs px-4 py-2 rounded-full capitalize ${filter === f ? 'bg-ink text-white' : 'bg-white border border-stone text-mute hover:bg-bone'}`}
                    >
                        {f === 'all' ? 'Todos' : f}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white border border-stone rounded-2xl overflow-hidden">
                    <table className="w-full text-sm" data-testid="orders-table">
                        <thead className="bg-bone">
                            <tr className="text-left">
                                <th className="px-5 py-3 tag-label">Canal</th>
                                <th className="px-5 py-3 tag-label">Cliente</th>
                                <th className="px-5 py-3 tag-label">Total</th>
                                <th className="px-5 py-3 tag-label">Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filtered.length === 0 && (
                                <tr><td colSpan="4" className="text-center py-8 text-mute">Nenhum pedido ainda.</td></tr>
                            )}
                            {filtered.map((o) => (
                                <tr key={o.order_id} onClick={() => setSelected(o)} className="border-t border-stone hover:bg-bone cursor-pointer" data-testid={`order-row-${o.order_id}`}>
                                    <td className="px-5 py-3">
                                        <span className={`text-xs px-2 py-1 rounded-full ${ORIGEM_COLORS[o.origem] || 'bg-stone'}`}>{o.origem}</span>
                                    </td>
                                    <td className="px-5 py-3 font-medium">{o.cliente_nome || '—'}</td>
                                    <td className="px-5 py-3 font-semibold">R$ {(o.total || 0).toFixed(2)}</td>
                                    <td className="px-5 py-3 text-mute text-xs">{new Date(o.created_at).toLocaleString('pt-BR')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="bg-ink text-white rounded-2xl p-5 grain min-h-[300px]">
                    <div className="tag-label" style={{ color: '#a8a6a0' }}>Payload JSON</div>
                    {selected ? (
                        <pre className="text-xs mt-4 overflow-auto whitespace-pre-wrap font-mono" data-testid="order-payload">
                            {JSON.stringify(selected.raw_payload, null, 2)}
                        </pre>
                    ) : (
                        <div className="text-white/60 text-sm mt-4">Selecione um pedido para ver o JSON estruturado.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
