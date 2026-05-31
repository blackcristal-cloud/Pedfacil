# PedFacil — PRD

## Problem Statement
Agente Mestre de Atendimento e Orquestração Comercial (multi-tenant SaaS) para restaurantes. Processa mensagens de WhatsApp, Instagram e iFood via IA (Gemini 3 Flash) com dupla validação de segurança (ID + CNPJ), trava de inadimplência, anti-fraude/jailbreak, modo Sincrede iFood e fluxo de coleta sequencial. Saídas estruturadas como tags JSON ([PRODUCAO_PEDIDO], [INTEGRACAO_IFOOD], [ALERTA_FRAUDE]).

## Personas
- Dono de restaurante PME brasileiro
- Gerente operacional do restaurante

## Tech Stack
- Backend: FastAPI + MongoDB (motor) + emergentintegrations
- Frontend: React 19 + TailwindCSS + Cabinet Grotesk/Manrope + Shadcn
- LLM: Gemini 3 Flash via Emergent LLM Key
- Auth: JWT (email/senha) + Emergent Google OAuth

## Implemented (v1 — 2026-02-25)
- Landing page (PedFacil) com hero, features bento, pricing
- Auth: JWT signup/login + Google OAuth (callback)
- Layout protegido com sidebar
- Dashboard com KPIs (pedidos hoje, ticket médio, alertas, por canal)
- Cardápio CRUD + importação CSV
- Taxas entrega + regras iFood
- Simulador de chat (3 canais) com tags detectadas
- Pedidos: lista + payload JSON
- Alertas anti-fraude
- Configurações do restaurante (CNPJ, status_assinatura, instruções extras)
- Webhooks públicos: /api/webhook/whatsapp|instagram|ifood/{restaurant_id}
- Agente Mestre v3.0 implementado com middleware (inadimplência → trava; anti-fraude → tag; iFood → modo sincrede)

## Backlog
- P1: Persistir histórico real do simulador no recarregamento (já salva no Mongo, falta UI de retomar)
- P1: Editor visual da prompt extra com preview
- P2: Integração real WhatsApp Cloud API
- P2: Integração real Instagram Graph API
- P2: Integração real iFood Order API
- P2: Stripe assinatura mensal (auto-marcar inadimplente)
- P2: Multi-usuário por restaurante (RBAC)
- P3: Heatmap de horários
