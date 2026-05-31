import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

export default function Fees() {
    const [fees, setFees] = useState([]);
    const [rules, setRules] = useState([]);
    const [feeForm, setFeeForm] = useState({ regiao: '', valor: '', cep_prefixo: '' });
    const [ruleForm, setRuleForm] = useState({ descricao: '', percentual_taxa: '', taxa_fixa: '' });

    const load = async () => {
        const [f, r] = await Promise.all([api.get('/fees'), api.get('/ifood-rules')]);
        setFees(f.data);
        setRules(r.data);
    };
    useEffect(() => { load(); }, []);

    const addFee = async (e) => {
        e.preventDefault();
        try {
            await api.post('/fees', { ...feeForm, valor: parseFloat(feeForm.valor), cep_prefixo: feeForm.cep_prefixo || null });
            setFeeForm({ regiao: '', valor: '', cep_prefixo: '' });
            toast.success('Taxa adicionada'); load();
        } catch { toast.error('Erro'); }
    };

    const addRule = async (e) => {
        e.preventDefault();
        try {
            await api.post('/ifood-rules', {
                descricao: ruleForm.descricao,
                percentual_taxa: parseFloat(ruleForm.percentual_taxa || 0),
                taxa_fixa: parseFloat(ruleForm.taxa_fixa || 0),
            });
            setRuleForm({ descricao: '', percentual_taxa: '', taxa_fixa: '' });
            toast.success('Regra adicionada'); load();
        } catch { toast.error('Erro'); }
    };

    return (
        <div className="p-8 lg:p-12">
            <div className="mb-8">
                <div className="tag-label">Financeiro</div>
                <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Taxas de entrega & regras iFood.</h1>
                <p className="text-mute mt-2 text-sm">Esses dados são injetados no agente IA em cada conversa para cálculo do total.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Delivery fees */}
                <div className="bg-white border border-stone rounded-2xl p-6">
                    <h2 className="font-display text-xl mb-4">Taxas de entrega por região</h2>
                    <form onSubmit={addFee} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
                        <input required value={feeForm.regiao} onChange={(e) => setFeeForm({ ...feeForm, regiao: e.target.value })} data-testid="fee-regiao-input" placeholder="Região (ex: Centro)" className="sm:col-span-2 border border-stone rounded-lg px-3 py-2 text-sm" />
                        <input required type="number" step="0.01" value={feeForm.valor} onChange={(e) => setFeeForm({ ...feeForm, valor: e.target.value })} data-testid="fee-valor-input" placeholder="R$" className="border border-stone rounded-lg px-3 py-2 text-sm" />
                        <button data-testid="fee-add-btn" className="btn-primary rounded-full text-sm font-semibold flex items-center justify-center gap-1"><Plus size={14}/></button>
                        <input value={feeForm.cep_prefixo} onChange={(e) => setFeeForm({ ...feeForm, cep_prefixo: e.target.value })} placeholder="CEP prefixo (opcional)" className="sm:col-span-4 border border-stone rounded-lg px-3 py-2 text-sm" />
                    </form>

                    <div className="divide-y divide-stone">
                        {fees.length === 0 && <div className="text-mute text-sm py-4">Nenhuma taxa cadastrada.</div>}
                        {fees.map((f) => (
                            <div key={f.fee_id} className="py-3 flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-sm">{f.regiao}</div>
                                    {f.cep_prefixo && <div className="text-xs text-mute">CEP {f.cep_prefixo}</div>}
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold">R$ {f.valor.toFixed(2)}</span>
                                    <button onClick={async () => { await api.delete(`/fees/${f.fee_id}`); load(); }} data-testid={`fee-delete-${f.fee_id}`} className="p-2 hover:bg-stone rounded-lg text-destructive"><Trash2 size={14} /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* iFood rules */}
                <div className="bg-white border border-stone rounded-2xl p-6">
                    <h2 className="font-display text-xl mb-4">Regras iFood</h2>
                    <form onSubmit={addRule} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-6">
                        <input required value={ruleForm.descricao} onChange={(e) => setRuleForm({ ...ruleForm, descricao: e.target.value })} data-testid="rule-desc-input" placeholder="Descrição" className="sm:col-span-2 border border-stone rounded-lg px-3 py-2 text-sm" />
                        <input type="number" step="0.01" value={ruleForm.percentual_taxa} onChange={(e) => setRuleForm({ ...ruleForm, percentual_taxa: e.target.value })} placeholder="% taxa" className="border border-stone rounded-lg px-3 py-2 text-sm" />
                        <input type="number" step="0.01" value={ruleForm.taxa_fixa} onChange={(e) => setRuleForm({ ...ruleForm, taxa_fixa: e.target.value })} placeholder="R$ fixo" className="border border-stone rounded-lg px-3 py-2 text-sm" />
                        <button data-testid="rule-add-btn" className="sm:col-span-4 btn-primary py-2 rounded-full text-sm font-semibold flex items-center justify-center gap-1"><Plus size={14}/> Adicionar regra</button>
                    </form>

                    <div className="divide-y divide-stone">
                        {rules.length === 0 && <div className="text-mute text-sm py-4">Nenhuma regra cadastrada.</div>}
                        {rules.map((r) => (
                            <div key={r.rule_id} className="py-3 flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-sm">{r.descricao}</div>
                                    <div className="text-xs text-mute">{r.percentual_taxa}% + R$ {r.taxa_fixa.toFixed(2)}</div>
                                </div>
                                <button onClick={async () => { await api.delete(`/ifood-rules/${r.rule_id}`); load(); }} data-testid={`rule-delete-${r.rule_id}`} className="p-2 hover:bg-stone rounded-lg text-destructive"><Trash2 size={14} /></button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
