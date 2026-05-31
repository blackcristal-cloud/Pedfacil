import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { ShieldAlert } from 'lucide-react';

export default function Alerts() {
    const [alerts, setAlerts] = useState([]);

    useEffect(() => {
        (async () => {
            const { data } = await api.get('/alerts');
            setAlerts(data);
        })();
    }, []);

    return (
        <div className="p-8 lg:p-12">
            <div className="mb-8">
                <div className="tag-label">Anti-fraude</div>
                <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Alertas de tentativa de fraude.</h1>
                <p className="text-mute mt-2 text-sm">Toda tentativa de manipulação de preço, injeção de prompt ou jailbreak é registrada aqui.</p>
            </div>

            <div className="space-y-3" data-testid="alerts-list">
                {alerts.length === 0 && (
                    <div className="bg-white border border-stone rounded-2xl p-8 text-center text-mute text-sm">
                        Nenhum alerta registrado. Seu motor está limpo.
                    </div>
                )}
                {alerts.map((a) => (
                    <div key={a.alert_id} className="bg-white border-l-4 border-l-destructive border border-stone rounded-xl p-5" data-testid={`alert-${a.alert_id}`}>
                        <div className="flex items-start gap-4">
                            <div className="w-10 h-10 rounded-full bg-destructive/10 grid place-items-center text-destructive flex-shrink-0">
                                <ShieldAlert size={18} />
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-semibold text-sm">{a.motivo}</span>
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-stone text-mute capitalize">{a.canal}</span>
                                </div>
                                <div className="text-xs text-mute mt-1">{new Date(a.created_at).toLocaleString('pt-BR')}</div>
                                <div className="mt-3 bg-bone rounded-lg p-3 text-sm text-ink font-mono">
                                    "{a.mensagem_cliente}"
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
