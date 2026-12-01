"""Rotas /api/... (como um express.Router() no Node).

As rotas só recebem os parâmetros, validam e chamam os serviços.
Toda a lógica fica em app/servicos/.
"""

from datetime import date
from typing import Literal

from fastapi import APIRouter, HTTPException, Query, Response

from app.config import LIMITE_ETANOL
from app.servicos import calculos, dados

roteador = APIRouter(prefix="/api", tags=["Combustíveis"])

# Descrições que aparecem na documentação (/docs)
DESC_ESTADO = "Sigla do estado (ex.: SP). Vazio = Brasil todo."
DESC_INICIO = "Data inicial (AAAA-MM-DD)."
DESC_FIM = "Data final (AAAA-MM-DD)."


def obter_dados_filtrados(estado, inicio, fim):
    """Valida os filtros e devolve os dados filtrados (ou um erro claro)."""
    if estado:
        estado = estado.upper()
        siglas = [e["sigla"] for e in dados.listar_estados()]
        if estado not in siglas:
            raise HTTPException(404, f"Estado '{estado}' não encontrado.")

    if inicio and fim and inicio > fim:
        raise HTTPException(422, "A data inicial deve ser anterior à data final.")

    df = dados.filtrar(estado, inicio, fim)
    if df["produto"].nunique() < 2:
        raise HTTPException(404, "Sem dados de gasolina e etanol para esse filtro.")
    return df


@roteador.get("/estados/lista", summary="Lista de estados disponíveis")
def lista_estados():
    return dados.listar_estados()


@roteador.get("/resumo", summary="Preços médios e qual combustível compensa")
def resumo(
    estado: str | None = Query(None, description=DESC_ESTADO),
    inicio: date | None = Query(None, description=DESC_INICIO),
    fim: date | None = Query(None, description=DESC_FIM),
):
    df = obter_dados_filtrados(estado, inicio, fim)
    return calculos.resumo(df)


@roteador.get("/estados", summary="Relação etanol/gasolina por estado")
def estados(
    inicio: date | None = Query(None, description=DESC_INICIO),
    fim: date | None = Query(None, description=DESC_FIM),
):
    df = obter_dados_filtrados(None, inicio, fim)
    return calculos.relacao_por_estado(df)


@roteador.get("/historico", summary="Evolução dos preços ao longo do tempo")
def historico(
    estado: str | None = Query(None, description=DESC_ESTADO),
    inicio: date | None = Query(None, description=DESC_INICIO),
    fim: date | None = Query(None, description=DESC_FIM),
    periodo: Literal["semana", "mes"] = Query("semana", description="Agrupar por semana ou mês."),
):
    df = obter_dados_filtrados(estado, inicio, fim)
    return calculos.historico(df, periodo)


@roteador.get("/comparar", summary="Um estado comparado com a média do Brasil")
def comparar(
    estado: str = Query("SP", description="Sigla do estado (padrão: SP)."),
    inicio: date | None = Query(None, description=DESC_INICIO),
    fim: date | None = Query(None, description=DESC_FIM),
):
    df_estado = obter_dados_filtrados(estado, inicio, fim)
    df_brasil = obter_dados_filtrados(None, inicio, fim)
    sigla = estado.upper()
    nome = next(e["nome"] for e in dados.listar_estados() if e["sigla"] == sigla)
    return {"estado": sigla, "nome": nome, **calculos.comparar_com_brasil(df_estado, df_brasil)}


@roteador.get("/baixar", summary="Baixar os dados filtrados (CSV)")
def baixar(
    estado: str | None = Query(None, description=DESC_ESTADO),
    inicio: date | None = Query(None, description=DESC_INICIO),
    fim: date | None = Query(None, description=DESC_FIM),
):
    df = obter_dados_filtrados(estado, inicio, fim)
    # Nome do arquivo com o filtro usado: fuelwise_sp_2024-11-04_a_2026-10-30.csv
    local = estado.lower() if estado else "brasil"
    nome = f"fuelwise_{local}_{df['data'].min().date()}_a_{df['data'].max().date()}.csv"
    # "attachment" faz o navegador baixar o arquivo em vez de abrir na tela
    # (como res.attachment() + res.send() no Express)
    return Response(
        content=dados.para_csv(df),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{nome}"'},
    )


@roteador.get("/calcular", summary="Calculadora: etanol ou gasolina?")
def calcular(
    # gt=0 → o FastAPI recusa zero ou negativo com erro 422 automaticamente
    etanol: float = Query(..., gt=0, description="Preço do litro do etanol (ex.: 4.29)."),
    gasolina: float = Query(..., gt=0, description="Preço do litro da gasolina (ex.: 6.19)."),
):
    return calculos.calcular_relacao(etanol, gasolina)


@roteador.get("/config", summary="Limite usado e período disponível")
def config():
    return {
        "limite_etanol": LIMITE_ETANOL,
        "periodo_disponivel": dados.periodo_disponivel(),
    }
