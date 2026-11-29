from fastapi import FastAPI

# Cria a aplicação (parecido com "const app = express()" no Node)
app = FastAPI(
    title="FuelWise API",
    description="Etanol ou gasolina? Análise dos preços de combustíveis da ANP.",
)


# Rota de teste: confirma que a API está no ar
@app.get("/api/status")
def status():
    # O FastAPI converte o dicionário em JSON automaticamente (como res.json() no Express)
    return {"status": "ok", "mensagem": "API do FuelWise funcionando"}
