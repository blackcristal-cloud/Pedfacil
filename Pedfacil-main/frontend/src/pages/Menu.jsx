import React, { useEffect, useState, useRef } from 'react';
import { api } from '../lib/api';
import { toast } from 'sonner';
import { Plus, Trash2, Upload, Edit2 } from 'lucide-react';

export default function Menu() {
    const [items, setItems] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const fileRef = useRef();

    const empty = { numero_prato: '', nome: '', descricao: '', preco: '', categoria: 'Pratos', adicionais_permitidos: '', permite_alteracoes: true, ativo: true };
    const [form, setForm] = useState(empty);

    const load = async () => {
        const { data } = await api.get('/menu');
        setItems(data);
    };
    useEffect(() => { load(); }, []);

    const submit = async (e) => {
        e.preventDefault();
        const payload = {
            ...form,
            preco: parseFloat(form.preco),
            adicionais_permitidos: form.adicionais_permitidos
                ? form.adicionais_permitidos.split(',').map((s) => s.trim()).filter(Boolean)
                : [],
        };
        try {
            if (editing) {
                await api.put(`/menu/${editing}`, payload);
                toast.success('Item atualizado');
            } else {
                await api.post('/menu', payload);
                toast.success('Item criado');
            }
            setForm(empty); setEditing(null); setShowForm(false);
            load();
        } catch (e) {
            toast.error(e.response?.data?.detail || 'Erro');
        }
    };

    const remove = async (id) => {
        if (!window.confirm('Remover este prato?')) return;
        await api.delete(`/menu/${id}`);
        toast.success('Removido');
        load();
    };

    const edit = (it) => {
        setEditing(it.item_id);
        setForm({
            numero_prato: it.numero_prato,
            nome: it.nome,
            descricao: it.descricao || '',
            preco: it.preco,
            categoria: it.categoria || 'Pratos',
            adicionais_permitidos: (it.adicionais_permitidos || []).join(', '),
            permite_alteracoes: it.permite_alteracoes,
            ativo: it.ativo,
        });
        setShowForm(true);
    };

    const uploadCsv = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const fd = new FormData();
        fd.append('file', file);
        try {
            const { data } = await api.post('/menu/import-csv', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            toast.success(`${data.inserted} itens importados`);
            load();
        } catch (e) {
            toast.error('Erro no CSV');
        }
        e.target.value = '';
    };

    return (
        <div className="p-8 lg:p-12">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                <div>
                    <div className="tag-label">Cardápio</div>
                    <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Gerencie os pratos.</h1>
                    <p className="text-mute mt-2 text-sm">Use Número do Prato para os clientes referenciarem rapidamente.</p>
                </div>
                <div className="flex gap-2">
                    <input ref={fileRef} type="file" accept=".csv" onChange={uploadCsv} className="hidden" data-testid="menu-csv-input" />
                    <button onClick={() => fileRef.current?.click()} data-testid="menu-import-csv-btn" className="border border-stone bg-white hover:bg-bone px-4 py-2.5 rounded-full text-sm font-medium flex items-center gap-2">
                        <Upload size={14} /> Importar CSV
                    </button>
                    <button onClick={() => { setEditing(null); setForm(empty); setShowForm(true); }} data-testid="menu-new-item-btn" className="btn-primary px-5 py-2.5 rounded-full text-sm font-semibold flex items-center gap-2">
                        <Plus size={14} /> Novo prato
                    </button>
                </div>
            </div>

            {showForm && (
                <form onSubmit={submit} className="bg-white border border-stone rounded-2xl p-6 mb-8 grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div>
                        <label className="tag-label block mb-1">Nº Prato</label>
                        <input required value={form.numero_prato} onChange={(e) => setForm({ ...form, numero_prato: e.target.value })} data-testid="menu-numero-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" placeholder="01" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="tag-label block mb-1">Nome</label>
                        <input required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} data-testid="menu-nome-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="tag-label block mb-1">Preço R$</label>
                        <input required type="number" step="0.01" value={form.preco} onChange={(e) => setForm({ ...form, preco: e.target.value })} data-testid="menu-preco-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div className="md:col-span-2">
                        <label className="tag-label block mb-1">Categoria</label>
                        <input value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })} className="w-full border border-stone rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div className="md:col-span-6">
                        <label className="tag-label block mb-1">Descrição</label>
                        <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} data-testid="menu-desc-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div className="md:col-span-6">
                        <label className="tag-label block mb-1">Adicionais permitidos (separe por vírgula)</label>
                        <input value={form.adicionais_permitidos} onChange={(e) => setForm({ ...form, adicionais_permitidos: e.target.value })} data-testid="menu-adicionais-input" className="w-full border border-stone rounded-lg px-3 py-2 text-sm" placeholder="ex: bacon, queijo extra, sem cebola" />
                    </div>
                    <div className="md:col-span-6 flex gap-3 items-center">
                        <label className="text-sm flex items-center gap-2">
                            <input type="checkbox" checked={form.ativo} onChange={(e) => setForm({ ...form, ativo: e.target.checked })} /> Ativo
                        </label>
                        <label className="text-sm flex items-center gap-2">
                            <input type="checkbox" checked={form.permite_alteracoes} onChange={(e) => setForm({ ...form, permite_alteracoes: e.target.checked })} /> Permite alterações
                        </label>
                        <div className="flex-1" />
                        <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 text-sm text-mute">Cancelar</button>
                        <button type="submit" data-testid="menu-save-btn" className="btn-primary px-5 py-2 rounded-full text-sm font-semibold">{editing ? 'Salvar' : 'Adicionar'}</button>
                    </div>
                </form>
            )}

            <div className="bg-white border border-stone rounded-2xl overflow-hidden">
                <table className="w-full text-sm" data-testid="menu-table">
                    <thead className="bg-bone">
                        <tr className="text-left">
                            <th className="px-5 py-3 tag-label">Nº</th>
                            <th className="px-5 py-3 tag-label">Prato</th>
                            <th className="px-5 py-3 tag-label">Categoria</th>
                            <th className="px-5 py-3 tag-label">Preço</th>
                            <th className="px-5 py-3 tag-label">Status</th>
                            <th className="px-5 py-3 tag-label text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 && (
                            <tr><td colSpan="6" className="text-center py-8 text-mute">Nenhum prato ainda. Adicione o primeiro!</td></tr>
                        )}
                        {items.map((it) => (
                            <tr key={it.item_id} className="border-t border-stone hover:bg-bone/60 transition">
                                <td className="px-5 py-3 font-mono">{it.numero_prato}</td>
                                <td className="px-5 py-3">
                                    <div className="font-medium">{it.nome}</div>
                                    {it.descricao && <div className="text-xs text-mute">{it.descricao}</div>}
                                </td>
                                <td className="px-5 py-3 text-mute">{it.categoria}</td>
                                <td className="px-5 py-3 font-semibold">R$ {it.preco.toFixed(2)}</td>
                                <td className="px-5 py-3">
                                    <span className={`text-xs px-2 py-1 rounded-full ${it.ativo ? 'bg-forest/10 text-forest' : 'bg-stone text-mute'}`}>
                                        {it.ativo ? 'Ativo' : 'Inativo'}
                                    </span>
                                </td>
                                <td className="px-5 py-3 text-right">
                                    <button onClick={() => edit(it)} data-testid={`menu-edit-${it.item_id}`} className="p-2 hover:bg-stone rounded-lg"><Edit2 size={14} /></button>
                                    <button onClick={() => remove(it.item_id)} data-testid={`menu-delete-${it.item_id}`} className="p-2 hover:bg-stone rounded-lg text-destructive"><Trash2 size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="mt-4 text-xs text-mute">
                <b>CSV:</b> colunas <code className="font-mono">numero_prato, nome, descricao, preco, categoria, adicionais_permitidos</code> (adicionais separados por <code>|</code>)
            </div>
        </div>
    );
}
