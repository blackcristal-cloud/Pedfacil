"""Pydantic models for PedFacil SaaS."""
from datetime import datetime, timezone
from typing import List, Optional, Literal, Any, Dict
from pydantic import BaseModel, Field, ConfigDict, EmailStr
import uuid


def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def gen_id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex[:12]}"


class IgnoreMongoId(BaseModel):
    model_config = ConfigDict(extra="ignore")


# ---- Users / Auth ----
class User(IgnoreMongoId):
    user_id: str = Field(default_factory=lambda: gen_id("usr"))
    email: str
    name: str
    picture: Optional[str] = None
    password_hash: Optional[str] = None
    auth_provider: Literal["email", "google"] = "email"
    restaurant_id: str
    created_at: datetime = Field(default_factory=now_utc)


class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)
    name: str
    nome_restaurante: str
    cnpj: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class GoogleSessionRequest(BaseModel):
    session_id: str


# ---- Restaurant (Tenant) ----
class Restaurant(IgnoreMongoId):
    restaurant_id: str = Field(default_factory=lambda: gen_id("rst"))
    owner_user_id: str
    nome: str
    cnpj: str
    status_assinatura: Literal["ativo", "inadimplente"] = "ativo"
    instrucoes_extras: str = ""
    created_at: datetime = Field(default_factory=now_utc)


class RestaurantUpdate(BaseModel):
    nome: Optional[str] = None
    cnpj: Optional[str] = None
    status_assinatura: Optional[Literal["ativo", "inadimplente"]] = None
    instrucoes_extras: Optional[str] = None


# ---- Menu ----
class MenuItem(IgnoreMongoId):
    item_id: str = Field(default_factory=lambda: gen_id("itm"))
    restaurant_id: str
    numero_prato: str  # "01", "02", etc
    nome: str
    descricao: str = ""
    preco: float
    categoria: str = "Pratos"
    adicionais_permitidos: List[str] = []
    permite_alteracoes: bool = True
    ativo: bool = True
    created_at: datetime = Field(default_factory=now_utc)


class MenuItemCreate(BaseModel):
    numero_prato: str
    nome: str
    descricao: str = ""
    preco: float
    categoria: str = "Pratos"
    adicionais_permitidos: List[str] = []
    permite_alteracoes: bool = True
    ativo: bool = True


class MenuItemUpdate(BaseModel):
    numero_prato: Optional[str] = None
    nome: Optional[str] = None
    descricao: Optional[str] = None
    preco: Optional[float] = None
    categoria: Optional[str] = None
    adicionais_permitidos: Optional[List[str]] = None
    permite_alteracoes: Optional[bool] = None
    ativo: Optional[bool] = None


# ---- Delivery Fees ----
class DeliveryFee(IgnoreMongoId):
    fee_id: str = Field(default_factory=lambda: gen_id("fee"))
    restaurant_id: str
    regiao: str  # "Centro", "Zona Sul", etc
    valor: float
    cep_prefixo: Optional[str] = None
    created_at: datetime = Field(default_factory=now_utc)


class DeliveryFeeCreate(BaseModel):
    regiao: str
    valor: float
    cep_prefixo: Optional[str] = None


# ---- iFood Rules ----
class IFoodRule(IgnoreMongoId):
    rule_id: str = Field(default_factory=lambda: gen_id("rul"))
    restaurant_id: str
    descricao: str
    percentual_taxa: float = 0  # ex: 23 (%)
    taxa_fixa: float = 0  # R$
    created_at: datetime = Field(default_factory=now_utc)


class IFoodRuleCreate(BaseModel):
    descricao: str
    percentual_taxa: float = 0
    taxa_fixa: float = 0


# ---- Orders ----
class Order(IgnoreMongoId):
    order_id: str = Field(default_factory=lambda: gen_id("ord"))
    restaurant_id: str
    origem: str  # whatsapp / instagram / ifood
    raw_payload: Dict[str, Any]
    cliente_nome: str = ""
    total: float = 0.0
    status: str = "novo"
    created_at: datetime = Field(default_factory=now_utc)


# ---- Fraud Alerts ----
class FraudAlert(IgnoreMongoId):
    alert_id: str = Field(default_factory=lambda: gen_id("alr"))
    restaurant_id: str
    motivo: str
    mensagem_cliente: str
    canal: str = "whatsapp"
    created_at: datetime = Field(default_factory=now_utc)


# ---- Chat Simulator ----
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str
    timestamp: datetime = Field(default_factory=now_utc)


class ChatSimulateRequest(BaseModel):
    canal: Literal["whatsapp", "instagram", "ifood_webhook"]
    mensagem: str
    session_id: Optional[str] = None
    cliente_nome: str = "Cliente"


class ChatSimulateResponse(BaseModel):
    session_id: str
    resposta: str
    tag_detectada: Optional[str] = None
    order_id: Optional[str] = None
    alert_id: Optional[str] = None


# ---- Sessions (Google Auth) ----
class UserSession(IgnoreMongoId):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=now_utc)
