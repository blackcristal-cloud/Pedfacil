import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { toast } from 'sonner';

export default function Settings() {
    const [rest, setRest] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        (async () => {
            const { data } = await api.get('/restaurant');
            setRest(data);
        })();
    }, []);

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await api.put('/restaurant', {
                nome: rest.nome,
                cnpj: rest.cnpj,
                status_assinatura: rest.status_assinatura,
                instrucoes_extras: rest.instrucoes_extras,
            });
            setRest(data);
            toast.success('Configurações salvas');
        } catch {
            toast.error('Erro ao salvar');
        } finally {
            setSaving(false);
        }
    };

    if (!rest) return <div className="p-12 tag-label">Carregando...</div>;

    return (
        <div className="p-8 lg:p-12 max-w-3xl">
            <div className="mb-8">
                <div className="tag-label">Configurações</div>
                <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Dados do restaurante.</h1>
            </div>

            <form onSubmit={save} className="bg-white border border-stone rounded-2xl p-6 space-y-5">
                <div>
                    <label className="tag-label block mb-2">ID do restaurante</label>
                    <div className="font-mono text-sm bg-bone border border-stone rounded-lg px-3 py-2 select-all" data-testid="settings-restaurant-id">
                        {rest.restaurant_id}
                    </div>
                </div>

                <div>
                    <label className="tag-label block mb-2">Nome</label>
                    <input value={rest.nome} onChange={(e) => setRest({ ...rest, nome: e.target.value })} data-testid="settings-nome-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" />
                </div>

                <div>
                    <label className="tag-label block mb-2">CNPJ</label>
                    <input value={rest.cnpj} onChange={(e) => setRest({ ...rest, cnpj: e.target.value })} data-testid="settings-cnpj-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" />
                </div>

                <div>
                    <label className="tag-label block mb-2">Status da assinatura</label>
                    <div className="flex gap-3">
                        {['ativo', 'inadimplente'].map((s) => (
                            <label key={s} className={`flex-1 border rounded-lg px-4 py-3 cursor-pointer text-sm ${rest.status_assinatura === s ? 'border-terracotta bg-terracotta/5' : 'border-stone'}`}>
                                <input type="radio" className="hidden" checked={rest.status_assinatura === s} onChange={() => setRest({ ...rest, status_assinatura: s })} data-testid={`settings-status-${s}`} />
                                <span className="font-medium capitalize">{s}</span>
                                <p className="text-xs text-mute mt-1">
                                    {s === 'ativo' ? 'Agente funciona normalmente.' : 'Agente trava e responde só a mensagem de cobrança.'}
                                </p>
                            </label>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="tag-label block mb-2">Instruções extras para o agente (opcional)</label>
                    <textarea value={rest.instrucoes_extras || ''} onChange={(e) => setRest({ ...rest, instrucoes_extras: e.target.value })} data-testid="settings-instrucoes-input" rows={4} className="w-full border border-stone rounded-lg px-3 py-2 text-sm" placeholder="Ex: 'Horário de funcionamento: 18h-23h. Entrega apenas até 5km.'" />
                </div>

                <button disabled={saving} data-testid="settings-save-btn" className="btn-primary px-6 py-2.5 rounded-full text-sm font-semibold disabled:opacity-60">
                    {saving ? 'Salvando...' : 'Salvar alterações'}
                </button>
            </form>
        </div>
    );
}
