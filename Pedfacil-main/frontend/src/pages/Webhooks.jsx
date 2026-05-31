import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { Copy, Check } from 'lucide-react';

const Endpoint = ({ method, path, body, testid }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        await navigator.clipboard.writeText(path);
        setCopied(true); setTimeout(() => setCopied(false), 1500);
    };
    return (
        <div className="bg-white border border-stone rounded-2xl p-6" data-testid={testid}>
            <div className="flex items-center gap-3 flex-wrap">
                <span className="text-xs font-mono px-2 py-1 rounded bg-forest text-white">{method}</span>
                <code className="text-xs font-mono flex-1 break-all">{path}</code>
                <button onClick={copy} className="p-1.5 hover:bg-stone rounded">
                    {copied ? <Check size={14} className="text-forest" /> : <Copy size={14} />}
                </button>
            </div>
            <div className="mt-4">
                <div className="tag-label mb-2">Body esperado</div>
                <pre className="text-xs font-mono bg-ink text-white p-4 rounded-lg overflow-auto">{body}</pre>
            </div>
        </div>
    );
};

export default function Webhooks() {
    const [rest, setRest] = useState(null);
    useEffect(() => {
        api.get('/restaurant').then(({ data }) => setRest(data));
    }, []);

    const base = process.env.REACT_APP_BACKEND_URL + '/api';
    const rid = rest?.restaurant_id || '<seu-restaurant-id>';

    return (
        <div className="p-8 lg:p-12 max-w-5xl">
            <div className="mb-8">
                <div className="tag-label">Integrações</div>
                <h1 className="text-3xl md:text-4xl font-display tracking-tighter mt-2">Webhooks por canal.</h1>
                <p className="text-mute mt-2 text-sm">Conecte WhatsApp, Instagram ou iFood apontando os webhooks abaixo. O motor identifica o canal, roda o middleware e responde.</p>
            </div>

            <div className="space-y-5">
                <Endpoint
                    method="POST"
                    path={`${base}/webhook/whatsapp/${rid}`}
                    body={`{\n  "message": "Oi, queria o prato 01",\n  "session_id": "5511999999999"\n}`}
                    testid="webhook-whatsapp"
                />
                <Endpoint
                    method="POST"
                    path={`${base}/webhook/instagram/${rid}`}
                    body={`{\n  "message": "queria pedir",\n  "session_id": "@cliente_ig"\n}`}
                    testid="webhook-instagram"
                />
                <Endpoint
                    method="POST"
                    path={`${base}/webhook/ifood/${rid}`}
                    body={`{\n  "orderId": "IF-1234",\n  "customer": { "name": "João" },\n  "items": [{ "name": "X-Burger", "qty": 1, "price": 29.90 }],\n  "total": 29.90\n}`}
                    testid="webhook-ifood"
                />
            </div>

            <div className="mt-8 bg-bone border border-stone rounded-2xl p-5 text-sm text-mute">
                <b className="text-ink">Resposta:</b> todos os webhooks retornam JSON com <code className="font-mono text-ink">resposta</code> (texto do agente), <code className="font-mono text-ink">tag_detectada</code> e, quando aplicável, <code className="font-mono text-ink">order_id</code> ou <code className="font-mono text-ink">alert_id</code>.
            </div>
        </div>
    );
}
