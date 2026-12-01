"""Configurações do back-end (como um config.js no Node)."""

import os
from pathlib import Path

# Regra de negócio: o etanol compensa quando custa até 70% do preço da gasolina
LIMITE_ETANOL = 0.70

# URL do front-end liberada no CORS (no Render, vem da variável de ambiente)
# (.rstrip("/") remove a barra final, que faria o CORS recusar a origem)
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173").rstrip("/")

# Caminhos (relativos a este arquivo, funcionam de qualquer pasta)
PASTA_BACKEND = Path(__file__).resolve().parent.parent
ARQUIVO_DADOS = PASTA_BACKEND / "dados" / "precos_limpos.csv"

# Build do React (gerado por "npm run build" em frontend/). Em produção, o
# FastAPI serve esses arquivos e o site inteiro roda em um serviço só.
PASTA_FRONTEND_DIST = PASTA_BACKEND.parent / "frontend" / "dist"
