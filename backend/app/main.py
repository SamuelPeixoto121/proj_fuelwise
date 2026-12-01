from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.config import FRONTEND_URL, PASTA_FRONTEND_DIST
from app.rotas.combustiveis import roteador

# Cria a aplicação (parecido com "const app = express()" no Node)
app = FastAPI(
    title="FuelWise API",
    description="Etanol ou gasolina? Análise dos preços de combustíveis da ANP.",
)

# CORS: só o front-end pode chamar a API pelo navegador
# (como app.use(cors({ origin: FRONTEND_URL })) no Express)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_methods=["GET"],
)

# Registra as rotas /api/... (como app.use(router) no Express)
app.include_router(roteador)


# Rota de teste: confirma que a API está no ar
@app.get("/api/status")
def status():
    # O FastAPI converte o dicionário em JSON automaticamente (como res.json() no Express)
    return {"status": "ok", "mensagem": "API do FuelWise funcionando"}


def traduzir_erro(erro):
    """Transforma um erro de validação do FastAPI em uma frase em português."""
    campo = erro["loc"][-1]
    ctx = erro.get("ctx", {})
    mensagens = {
        "missing": f"O parâmetro '{campo}' é obrigatório.",
        "greater_than": f"O parâmetro '{campo}' deve ser maior que {ctx.get('gt', 0):g}.",
        "float_parsing": f"O parâmetro '{campo}' deve ser um número (use ponto: 4.29).",
        "date_from_datetime_parsing": f"O parâmetro '{campo}' deve ser uma data no formato AAAA-MM-DD.",
        "date_parsing": f"O parâmetro '{campo}' deve ser uma data no formato AAAA-MM-DD.",
        "literal_error": f"O parâmetro '{campo}' deve ser {ctx.get('expected', '').replace(' or ', ' ou ')}.",
    }
    return mensagens.get(erro["type"], f"O parâmetro '{campo}' é inválido.")


# Erros de validação (422) no mesmo formato dos outros erros: {"detail": "mensagem"}
# (parecido com um middleware de erro no Express)
@app.exception_handler(RequestValidationError)
async def erro_de_validacao(request: Request, exc: RequestValidationError):
    mensagem = " ".join(traduzir_erro(e) for e in exc.errors())
    return JSONResponse(status_code=422, content={"detail": mensagem})


# Site React: se o build existir, o FastAPI serve os arquivos em "/"
# (como app.use(express.static("dist")) no Express). Fica por ÚLTIMO para
# que /api/... e /docs sejam encontrados antes dos arquivos estáticos.
if PASTA_FRONTEND_DIST.exists():
    app.mount("/", StaticFiles(directory=PASTA_FRONTEND_DIST, html=True), name="site")
