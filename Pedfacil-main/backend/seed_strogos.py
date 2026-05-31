"""Seed Strogos House (primeiro cliente PedFacil) com os dados oficiais do template."""
import asyncio
import os
import sys
from pathlib import Path
from datetime import datetime, timezone

sys.path.insert(0, str(Path(__file__).parent))

from dotenv import load_dotenv
load_dotenv(Path(__file__).parent / '.env')

from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt

from models import User, Restaurant, MenuItem, DeliveryFee, IFoodRule


# ===== DADOS OFICIAIS DO TEMPLATE =====
RESTAURANT_ID = "001"
SEED_CNPJ = "66.595.360/0001-91"
SEED_RESTAURANT = "Strogos House"

SEED_EMAIL = os.environ.get("SEED_OWNER_EMAIL", "owner@strogoshouse.com.br")
SEED_PASSWORD = os.environ.get("SEED_OWNER_PASSWORD", "strogos2026")
SEED_NAME = "Proprietário Strogos House"

INSTRUCOES_EXTRAS = """Nome do Estabelecimento: Strogos House.
Formas de pagamento aceitas: Pix, Cartão de Crédito, Cartão de Débito, Dinheiro (perguntar sobre troco).
Obrigatório perguntar ao cliente: Nome, se quer CPF na nota, alterações nos pratos, e endereço completo.
Canais de atendimento: WhatsApp, Instagram e iFood."""

# Cardápio oficial
MENU = [
    {
        "numero_prato": "01",
        "nome": "Estrogonofe de Frango com Champignon",
        "descricao": "450g sólido / 750ml total. Acompanhamento incluso.",
        "preco": 33.99,
        "categoria": "Estrogonofes",
        "adicionais_permitidos": ["Com Champignon", "Sem Champignon"],
    },
    {
        "numero_prato": "02",
        "nome": "Estrogonofe de Patinho Bovino com Champignon",
        "descricao": "450g sólido / 750ml total. Acompanhamento incluso.",
        "preco": 39.99,
        "categoria": "Estrogonofes",
        "adicionais_permitidos": ["Com Champignon", "Sem Champignon"],
    },
    {
        "numero_prato": "03",
        "nome": "Estrogonofe de Filé Mignon Suíno com Champignon",
        "descricao": "450g sólido / 750ml total. Acompanhamento incluso.",
        "preco": 36.99,
        "categoria": "Estrogonofes",
        "adicionais_permitidos": ["Com Champignon", "Sem Champignon"],
    },
    {
        "numero_prato": "04",
        "nome": "Estrogonofe Misto (Carne + Frango) com Champignon",
        "descricao": "450g sólido / 750ml total. Acompanhamento incluso.",
        "preco": 35.99,
        "categoria": "Estrogonofes",
        "adicionais_permitidos": ["Com Champignon", "Sem Champignon"],
    },
    {
        "numero_prato": "05",
        "nome": "Refrigerante lata 350ml",
        "descricao": "Lata 350ml gelada.",
        "preco": 9.00,
        "categoria": "Bebidas",
        "adicionais_permitidos": ["Guaraná Antartica", "Coca-Cola", "Fanta Laranja"],
    },
]

# Taxa de entrega oficial: R$ 7,00 fixo
FEES = [
    {"regiao": "Taxa padrão (simulação iFood)", "valor": 7.00, "cep_prefixo": None},
]

# Regras iFood (template oficial menciona "Simulação Tabela iFood")
IFOOD_RULES = [
    {"descricao": "Taxa fixa de entrega (simulação iFood)", "percentual_taxa": 0.0, "taxa_fixa": 7.00},
]


def serialize_dt(doc: dict) -> dict:
    return {k: (v.isoformat() if isinstance(v, datetime) else v) for k, v in doc.items()}


async def main():
    mongo_url = os.environ["MONGO_URL"]
    db_name = os.environ["DB_NAME"]
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]

    # Cleanup: remove qualquer instância antiga associada ao email do owner ou ao restaurant_id "001"
    old_users = await db.users.find({"email": SEED_EMAIL}, {"_id": 0}).to_list(10)
    old_restaurant_ids = {u["restaurant_id"] for u in old_users}
    old_restaurant_ids.add(RESTAURANT_ID)

    for rid in old_restaurant_ids:
        await db.menu_items.delete_many({"restaurant_id": rid})
        await db.delivery_fees.delete_many({"restaurant_id": rid})
        await db.ifood_rules.delete_many({"restaurant_id": rid})
        await db.orders.delete_many({"restaurant_id": rid})
        await db.fraud_alerts.delete_many({"restaurant_id": rid})
        await db.chat_sessions.delete_many({"restaurant_id": rid})
        await db.restaurants.delete_one({"restaurant_id": rid})
    await db.users.delete_many({"email": SEED_EMAIL})
    print(f"🧹 Limpeza concluída para {SEED_EMAIL} / restaurant_id={RESTAURANT_ID}")

    # Restaurante com ID fixo "001"
    restaurant = Restaurant(
        restaurant_id=RESTAURANT_ID,
        owner_user_id="pending",
        nome=SEED_RESTAURANT,
        cnpj=SEED_CNPJ,
        status_assinatura="ativo",
        instrucoes_extras=INSTRUCOES_EXTRAS,
    )
    pw_hash = bcrypt.hashpw(SEED_PASSWORD.encode(), bcrypt.gensalt()).decode()
    user = User(
        email=SEED_EMAIL,
        name=SEED_NAME,
        password_hash=pw_hash,
        auth_provider="email",
        restaurant_id=RESTAURANT_ID,
    )
    restaurant.owner_user_id = user.user_id

    await db.restaurants.insert_one(serialize_dt(restaurant.model_dump()))
    await db.users.insert_one(serialize_dt(user.model_dump()))
    print(f"✅ Restaurante criado: {SEED_RESTAURANT} · ID={RESTAURANT_ID} · CNPJ={SEED_CNPJ}")
    print(f"✅ Usuário criado: {SEED_EMAIL}")

    for m in MENU:
        item = MenuItem(restaurant_id=RESTAURANT_ID, **m)
        await db.menu_items.insert_one(serialize_dt(item.model_dump()))
    print(f"✅ {len(MENU)} pratos cadastrados")

    for f in FEES:
        fee = DeliveryFee(restaurant_id=RESTAURANT_ID, **f)
        await db.delivery_fees.insert_one(serialize_dt(fee.model_dump()))
    print(f"✅ {len(FEES)} taxa(s) de entrega cadastrada(s) — R$ 7,00 fixo")

    for r in IFOOD_RULES:
        rule = IFoodRule(restaurant_id=RESTAURANT_ID, **r)
        await db.ifood_rules.insert_one(serialize_dt(rule.model_dump()))
    print(f"✅ {len(IFOOD_RULES)} regra(s) iFood cadastrada(s)")

    print("\n🎉 Seed oficial do primeiro cliente (Strogos House) concluído!")
    print(f"   ID Restaurante: {RESTAURANT_ID}")
    print(f"   CNPJ: {SEED_CNPJ}")
    print(f"   Login: {SEED_EMAIL}")
    print(f"   Senha: {SEED_PASSWORD}")
    client.close()


if __name__ == "__main__":
    asyncio.run(main())
