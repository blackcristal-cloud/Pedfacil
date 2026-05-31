"""PedFacil - Master Agent SaaS Backend"""
import os
import csv
import io
import uuid
import logging
import secrets
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import List, Optional, Dict, Any

import bcrypt
import httpx
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, UploadFile, File, Cookie, Header
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient

from models import (
    User, Restaurant, MenuItem, MenuItemCreate, MenuItemUpdate,
    DeliveryFee, DeliveryFeeCreate, IFoodRule, IFoodRuleCreate,
    Order, FraudAlert, UserSession,
    SignupRequest, LoginRequest, GoogleSessionRequest,
    RestaurantUpdate, ChatSimulateRequest, ChatSimulateResponse,
    now_utc, gen_id,
)
from ai_agent import build_system_prompt, call_agent, detect_tag

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("pedfacil")

# Mongo
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT
JWT_SECRET = os.environ.get('JWT_SECRET', 'change-me')
JWT_ALG = os.environ.get('JWT_ALG', 'HS256')
JWT_EXPIRE_HOURS = 24 * 7

EMERGENT_AUTH_URL = os.environ.get('EMERGENT_AUTH_SESSION_URL', '')

app = FastAPI(title="PedFacil API", version="3.0.0")
api = APIRouter(prefix="/api")


# ---------- Helpers ----------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False


def create_jwt(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRE_HOURS),
        "iat": datetime.now(timezone.utc),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALG)


def decode_jwt(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        return payload.get("user_id")
    except Exception:
        return None


async def get_current_user(
    authorization: Optional[str] = Header(None),
    session_token: Optional[str] = Cookie(None),
) -> User:
    """Resolve user via JWT (Authorization Bearer) or Emergent session_token (cookie/header)."""
    user_id: Optional[str] = None

    # 1) Try Bearer JWT first
    if authorization and authorization.startswith("Bearer "):
        token = authorization[len("Bearer "):].strip()
        # JWT decoding
        uid = decode_jwt(token)
        if uid:
            user_id = uid
        else:
            # Maybe it's an emergent session token
            sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
            if sess:
                exp = sess.get("expires_at")
                if isinstance(exp, str):
                    exp = datetime.fromisoformat(exp)
                if exp.tzinfo is None:
                    exp = exp.replace(tzinfo=timezone.utc)
                if exp >= datetime.now(timezone.utc):
                    user_id = sess["user_id"]

    # 2) Try cookie session_token (Emergent Google Auth)
    if not user_id and session_token:
        sess = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
        if sess:
            exp = sess.get("expires_at")
            if isinstance(exp, str):
                exp = datetime.fromisoformat(exp)
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            if exp >= datetime.now(timezone.utc):
                user_id = sess["user_id"]

    if not user_id:
        raise HTTPException(status_code=401, detail="Não autenticado")

    user_doc = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not user_doc:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")
    return User(**user_doc)


async def get_user_restaurant(user: User) -> Restaurant:
    doc = await db.restaurants.find_one({"restaurant_id": user.restaurant_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Restaurante não encontrado")
    return Restaurant(**doc)


def serialize_dt(doc: dict) -> dict:
    """Convert datetime objects to ISO strings for Mongo storage."""
    out = {}
    for k, v in doc.items():
        if isinstance(v, datetime):
            out[k] = v.isoformat()
        else:
            out[k] = v
    return out


def deserialize_dt(doc: dict, dt_fields: List[str]) -> dict:
    for f in dt_fields:
        v = doc.get(f)
        if isinstance(v, str):
            try:
                doc[f] = datetime.fromisoformat(v)
            except Exception:
                pass
    return doc


# ---------- Health ----------
@api.get("/")
async def root():
    return {"service": "PedFacil", "version": "3.0.0", "status": "ok"}


# ---------- Auth: Signup / Login (JWT) ----------
@api.post("/auth/signup")
async def signup(req: SignupRequest):
    existing = await db.users.find_one({"email": req.email.lower()}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email já cadastrado")

    restaurant = Restaurant(
        owner_user_id="pending",
        nome=req.nome_restaurante,
        cnpj=req.cnpj,
        status_assinatura="ativo",
    )
    user = User(
        email=req.email.lower(),
        name=req.name,
        password_hash=hash_password(req.password),
        auth_provider="email",
        restaurant_id=restaurant.restaurant_id,
    )
    restaurant.owner_user_id = user.user_id

    await db.restaurants.insert_one(serialize_dt(restaurant.model_dump()))
    await db.users.insert_one(serialize_dt(user.model_dump()))

    token = create_jwt(user.user_id)
    return {
        "token": token,
        "user": {
            "user_id": user.user_id,
            "email": user.email,
            "name": user.name,
            "restaurant_id": user.restaurant_id,
        },
    }


@api.post("/auth/login")
async def login(req: LoginRequest):
    doc = await db.users.find_one({"email": req.email.lower()}, {"_id": 0})
    if not doc or not doc.get("password_hash"):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")
    if not verify_password(req.password, doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciais inválidas")

    user = User(**doc)
    token = create_jwt(user.user_id)
    return {
        "token": token,
        "user": {
            "user_id": user.user_id,
            "email": user.email,
            "name": user.name,
            "restaurant_id": user.restaurant_id,
        },
    }


# ---------- Auth: Emergent Google Session ----------
@api.post("/auth/session")
async def auth_session(req: GoogleSessionRequest, response: Response):
    if not EMERGENT_AUTH_URL:
        raise HTTPException(status_code=500, detail="Auth não configurada")

    async with httpx.AsyncClient(timeout=15) as cli:
        r = await cli.get(EMERGENT_AUTH_URL, headers={"X-Session-ID": req.session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Sessão inválida")
    data = r.json()
    email = data["email"].lower()
    name = data.get("name", email.split("@")[0])
    picture = data.get("picture", "")
    session_token = data["session_token"]

    # Upsert user
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user = User(**existing)
        if not user.picture and picture:
            await db.users.update_one({"user_id": user.user_id}, {"$set": {"picture": picture}})
            user.picture = picture
    else:
        restaurant = Restaurant(
            owner_user_id="pending",
            nome=f"Restaurante de {name}",
            cnpj="",
            status_assinatura="ativo",
        )
        user = User(
            email=email,
            name=name,
            picture=picture,
            auth_provider="google",
            restaurant_id=restaurant.restaurant_id,
        )
        restaurant.owner_user_id = user.user_id
        await db.restaurants.insert_one(serialize_dt(restaurant.model_dump()))
        await db.users.insert_one(serialize_dt(user.model_dump()))

    # Save session
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    sess = UserSession(user_id=user.user_id, session_token=session_token, expires_at=expires_at)
    await db.user_sessions.update_one(
        {"session_token": session_token},
        {"$set": serialize_dt(sess.model_dump())},
        upsert=True,
    )

    # Set httpOnly cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=7 * 24 * 3600,
    )

    return {
        "user": {
            "user_id": user.user_id,
            "email": user.email,
            "name": user.name,
            "picture": user.picture,
            "restaurant_id": user.restaurant_id,
        },
        "session_token": session_token,
    }


@api.get("/auth/me")
async def me(user: User = Depends(get_current_user)):
    return {
        "user_id": user.user_id,
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
        "restaurant_id": user.restaurant_id,
        "auth_provider": user.auth_provider,
    }


@api.post("/auth/logout")
async def logout(response: Response, session_token: Optional[str] = Cookie(None)):
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie(key="session_token", path="/")
    return {"ok": True}


# ---------- Restaurant ----------
@api.get("/restaurant")
async def get_restaurant(user: User = Depends(get_current_user)):
    rest = await get_user_restaurant(user)
    return rest.model_dump()


@api.put("/restaurant")
async def update_restaurant(req: RestaurantUpdate, user: User = Depends(get_current_user)):
    rest = await get_user_restaurant(user)
    updates = {k: v for k, v in req.model_dump().items() if v is not None}
    if updates:
        await db.restaurants.update_one({"restaurant_id": rest.restaurant_id}, {"$set": updates})
    doc = await db.restaurants.find_one({"restaurant_id": rest.restaurant_id}, {"_id": 0})
    return Restaurant(**doc).model_dump()


# ---------- Menu ----------
@api.get("/menu")
async def list_menu(user: User = Depends(get_current_user)):
    items = await db.menu_items.find({"restaurant_id": user.restaurant_id}, {"_id": 0}).to_list(500)
    items.sort(key=lambda x: x.get("numero_prato", "99"))
    return items


@api.post("/menu")
async def create_menu_item(req: MenuItemCreate, user: User = Depends(get_current_user)):
    item = MenuItem(restaurant_id=user.restaurant_id, **req.model_dump())
    await db.menu_items.insert_one(serialize_dt(item.model_dump()))
    return item.model_dump()


@api.put("/menu/{item_id}")
async def update_menu_item(item_id: str, req: MenuItemUpdate, user: User = Depends(get_current_user)):
    updates = {k: v for k, v in req.model_dump().items() if v is not None}
    if updates:
        await db.menu_items.update_one(
            {"item_id": item_id, "restaurant_id": user.restaurant_id},
            {"$set": updates},
        )
    doc = await db.menu_items.find_one({"item_id": item_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Item não encontrado")
    return doc


@api.delete("/menu/{item_id}")
async def delete_menu_item(item_id: str, user: User = Depends(get_current_user)):
    await db.menu_items.delete_one({"item_id": item_id, "restaurant_id": user.restaurant_id})
    return {"ok": True}


@api.post("/menu/import-csv")
async def import_menu_csv(file: UploadFile = File(...), user: User = Depends(get_current_user)):
    """CSV columns: numero_prato,nome,descricao,preco,categoria,adicionais_permitidos (pipe-separated)"""
    content = await file.read()
    text = content.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))
    inserted = 0
    for row in reader:
        try:
            adicionais = [a.strip() for a in (row.get("adicionais_permitidos", "") or "").split("|") if a.strip()]
            item = MenuItem(
                restaurant_id=user.restaurant_id,
                numero_prato=str(row.get("numero_prato", "")).strip(),
                nome=row.get("nome", "").strip(),
                descricao=row.get("descricao", "").strip(),
                preco=float(row.get("preco", 0) or 0),
                categoria=row.get("categoria", "Pratos").strip() or "Pratos",
                adicionais_permitidos=adicionais,
            )
            if item.numero_prato and item.nome:
                await db.menu_items.insert_one(serialize_dt(item.model_dump()))
                inserted += 1
        except Exception as e:
            logger.warning(f"CSV row skipped: {e}")
    return {"inserted": inserted}


# ---------- Delivery Fees ----------
@api.get("/fees")
async def list_fees(user: User = Depends(get_current_user)):
    return await db.delivery_fees.find({"restaurant_id": user.restaurant_id}, {"_id": 0}).to_list(200)


@api.post("/fees")
async def create_fee(req: DeliveryFeeCreate, user: User = Depends(get_current_user)):
    fee = DeliveryFee(restaurant_id=user.restaurant_id, **req.model_dump())
    await db.delivery_fees.insert_one(serialize_dt(fee.model_dump()))
    return fee.model_dump()


@api.delete("/fees/{fee_id}")
async def delete_fee(fee_id: str, user: User = Depends(get_current_user)):
    await db.delivery_fees.delete_one({"fee_id": fee_id, "restaurant_id": user.restaurant_id})
    return {"ok": True}


# ---------- iFood Rules ----------
@api.get("/ifood-rules")
async def list_rules(user: User = Depends(get_current_user)):
    return await db.ifood_rules.find({"restaurant_id": user.restaurant_id}, {"_id": 0}).to_list(50)


@api.post("/ifood-rules")
async def create_rule(req: IFoodRuleCreate, user: User = Depends(get_current_user)):
    rule = IFoodRule(restaurant_id=user.restaurant_id, **req.model_dump())
    await db.ifood_rules.insert_one(serialize_dt(rule.model_dump()))
    return rule.model_dump()


@api.delete("/ifood-rules/{rule_id}")
async def delete_rule(rule_id: str, user: User = Depends(get_current_user)):
    await db.ifood_rules.delete_one({"rule_id": rule_id, "restaurant_id": user.restaurant_id})
    return {"ok": True}


# ---------- Orders & Alerts ----------
@api.get("/orders")
async def list_orders(user: User = Depends(get_current_user)):
    docs = await db.orders.find({"restaurant_id": user.restaurant_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@api.get("/alerts")
async def list_alerts(user: User = Depends(get_current_user)):
    docs = await db.fraud_alerts.find({"restaurant_id": user.restaurant_id}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


# ---------- Agent Core (used by simulator + webhooks) ----------
async def run_agent_for_restaurant(
    restaurant: Restaurant,
    canal_origem: str,
    mensagem: str,
    session_id: Optional[str] = None,
    persist_session: bool = True,
) -> Dict[str, Any]:
    """Core orchestration: build prompt, middleware checks, call LLM, parse tags, persist artifacts."""
    # REGRA 1 (TRAVA INADIMPLÊNCIA) - short-circuit
    if restaurant.status_assinatura == "inadimplente":
        return {
            "session_id": session_id or gen_id("sess"),
            "resposta": "Ops! Entre em contato conosco, seu sistema está oscilando.",
            "tag_detectada": None,
        }

    sid = session_id or gen_id("sess")

    # Load context
    menu_docs = await db.menu_items.find({"restaurant_id": restaurant.restaurant_id, "ativo": True}, {"_id": 0}).to_list(500)
    fee_docs = await db.delivery_fees.find({"restaurant_id": restaurant.restaurant_id}, {"_id": 0}).to_list(200)
    rule_docs = await db.ifood_rules.find({"restaurant_id": restaurant.restaurant_id}, {"_id": 0}).to_list(50)

    system_prompt = build_system_prompt(
        restaurant_id=restaurant.restaurant_id,
        cnpj=restaurant.cnpj,
        status_assinatura=restaurant.status_assinatura,
        canal_origem=canal_origem,
        cardapio=menu_docs,
        taxas=fee_docs,
        ifood_rules=rule_docs,
        instrucoes_extras=restaurant.instrucoes_extras,
    )

    # Persist user msg if simulator
    if persist_session:
        await db.chat_sessions.update_one(
            {"session_id": sid},
            {
                "$setOnInsert": {
                    "session_id": sid,
                    "restaurant_id": restaurant.restaurant_id,
                    "canal": canal_origem,
                    "created_at": now_utc().isoformat(),
                },
                "$push": {"messages": {"role": "user", "content": mensagem, "ts": now_utc().isoformat()}},
            },
            upsert=True,
        )

    raw_response = await call_agent(system_prompt, sid, [], mensagem)
    tag, parsed, cleaned = detect_tag(raw_response)

    result: Dict[str, Any] = {
        "session_id": sid,
        "resposta": cleaned if tag else raw_response,
        "raw": raw_response,
        "tag_detectada": tag,
    }

    # Persist artifacts based on tag
    if tag == "ALERTA_FRAUDE":
        motivo = (parsed or {}).get("motivo", "Tentativa de injeção/burlar preço")
        alert = FraudAlert(
            restaurant_id=restaurant.restaurant_id,
            motivo=motivo,
            mensagem_cliente=mensagem,
            canal=canal_origem,
        )
        await db.fraud_alerts.insert_one(serialize_dt(alert.model_dump()))
        result["alert_id"] = alert.alert_id

    elif tag == "PRODUCAO_PEDIDO" and parsed:
        total = 0.0
        try:
            total = float(parsed.get("pedido", {}).get("financeiro", {}).get("total", 0) or 0)
        except Exception:
            pass
        order = Order(
            restaurant_id=restaurant.restaurant_id,
            origem=canal_origem,
            raw_payload=parsed,
            cliente_nome=str(parsed.get("cliente", {}).get("nome", "")),
            total=total,
        )
        await db.orders.insert_one(serialize_dt(order.model_dump()))
        result["order_id"] = order.order_id

    elif tag == "INTEGRACAO_IFOOD" and parsed:
        total = 0.0
        try:
            total = float(parsed.get("dados_pedido", {}).get("total", 0) or 0)
        except Exception:
            pass
        order = Order(
            restaurant_id=restaurant.restaurant_id,
            origem="ifood",
            raw_payload=parsed,
            cliente_nome=str(parsed.get("dados_pedido", {}).get("cliente", "")),
            total=total,
        )
        await db.orders.insert_one(serialize_dt(order.model_dump()))
        result["order_id"] = order.order_id

    if persist_session:
        await db.chat_sessions.update_one(
            {"session_id": sid},
            {"$push": {"messages": {"role": "assistant", "content": result["resposta"], "ts": now_utc().isoformat()}}},
        )

    return result


# ---------- Simulator ----------
@api.post("/agent/simulate", response_model=ChatSimulateResponse)
async def agent_simulate(req: ChatSimulateRequest, user: User = Depends(get_current_user)):
    rest = await get_user_restaurant(user)
    result = await run_agent_for_restaurant(rest, req.canal, req.mensagem, req.session_id, persist_session=True)
    return ChatSimulateResponse(
        session_id=result["session_id"],
        resposta=result["resposta"],
        tag_detectada=result.get("tag_detectada"),
        order_id=result.get("order_id"),
        alert_id=result.get("alert_id"),
    )


@api.get("/agent/sessions/{session_id}")
async def get_chat_session(session_id: str, user: User = Depends(get_current_user)):
    doc = await db.chat_sessions.find_one(
        {"session_id": session_id, "restaurant_id": user.restaurant_id},
        {"_id": 0},
    )
    if not doc:
        raise HTTPException(404, "Sessão não encontrada")
    return doc


# ---------- Webhooks (public, scoped by restaurant_id) ----------
async def _resolve_restaurant_by_id(restaurant_id: str) -> Restaurant:
    doc = await db.restaurants.find_one({"restaurant_id": restaurant_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Restaurante não encontrado")
    return Restaurant(**doc)


@api.post("/webhook/whatsapp/{restaurant_id}")
async def webhook_whatsapp(restaurant_id: str, payload: Dict[str, Any]):
    rest = await _resolve_restaurant_by_id(restaurant_id)
    mensagem = str(payload.get("message") or payload.get("text") or "")
    session_id = payload.get("session_id") or payload.get("phone") or gen_id("wa")
    result = await run_agent_for_restaurant(rest, "whatsapp", mensagem, session_id, persist_session=True)
    return result


@api.post("/webhook/instagram/{restaurant_id}")
async def webhook_instagram(restaurant_id: str, payload: Dict[str, Any]):
    rest = await _resolve_restaurant_by_id(restaurant_id)
    mensagem = str(payload.get("message") or payload.get("text") or "")
    session_id = payload.get("session_id") or payload.get("user") or gen_id("ig")
    result = await run_agent_for_restaurant(rest, "instagram", mensagem, session_id, persist_session=True)
    return result


@api.post("/webhook/ifood/{restaurant_id}")
async def webhook_ifood(restaurant_id: str, payload: Dict[str, Any]):
    rest = await _resolve_restaurant_by_id(restaurant_id)
    # Pass raw payload as text
    import json as _json
    mensagem = _json.dumps(payload, ensure_ascii=False)
    session_id = payload.get("orderId") or gen_id("if")
    result = await run_agent_for_restaurant(rest, "ifood_webhook", mensagem, session_id, persist_session=True)
    return result


# ---------- KPIs ----------
@api.get("/dashboard/stats")
async def dashboard_stats(user: User = Depends(get_current_user)):
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0).isoformat()
    pipeline_today = await db.orders.find(
        {"restaurant_id": user.restaurant_id, "created_at": {"$gte": today}},
        {"_id": 0},
    ).to_list(1000)
    total_orders = await db.orders.count_documents({"restaurant_id": user.restaurant_id})
    total_alerts = await db.fraud_alerts.count_documents({"restaurant_id": user.restaurant_id})
    pedidos_hoje = len(pipeline_today)
    receita_hoje = sum(o.get("total", 0) for o in pipeline_today)
    ticket_medio = (receita_hoje / pedidos_hoje) if pedidos_hoje else 0
    # by channel
    by_channel: Dict[str, int] = {"whatsapp": 0, "instagram": 0, "ifood": 0}
    async for o in db.orders.find({"restaurant_id": user.restaurant_id}, {"_id": 0, "origem": 1}).limit(1000):
        c = o.get("origem", "outro")
        if c in by_channel:
            by_channel[c] += 1
    return {
        "pedidos_hoje": pedidos_hoje,
        "receita_hoje": round(receita_hoje, 2),
        "ticket_medio": round(ticket_medio, 2),
        "total_pedidos": total_orders,
        "total_alertas": total_alerts,
        "por_canal": by_channel,
    }


# Mount router
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origin_regex=".*",
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
