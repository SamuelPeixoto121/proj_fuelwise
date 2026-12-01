"""Carrega o CSV limpo e aplica os filtros (estado e período)."""

from functools import lru_cache

import pandas as pd

from app.config import ARQUIVO_DADOS

NOMES_ESTADOS = {
    "AC": "Acre", "AL": "Alagoas", "AM": "Amazonas", "AP": "Amapá",
    "BA": "Bahia", "CE": "Ceará", "DF": "Distrito Federal",
    "ES": "Espírito Santo", "GO": "Goiás", "MA": "Maranhão",
    "MG": "Minas Gerais", "MS": "Mato Grosso do Sul", "MT": "Mato Grosso",
    "PA": "Pará", "PB": "Paraíba", "PE": "Pernambuco", "PI": "Piauí",
    "PR": "Paraná", "RJ": "Rio de Janeiro", "RN": "Rio Grande do Norte",
    "RO": "Rondônia", "RR": "Roraima", "RS": "Rio Grande do Sul",
    "SC": "Santa Catarina", "SE": "Sergipe", "SP": "São Paulo",
    "TO": "Tocantins",
}


# @lru_cache guarda o resultado: o CSV é lido só na primeira chamada
# e depois fica em memória (não lê o arquivo a cada requisição)
@lru_cache
def carregar_dados():
    return pd.read_csv(ARQUIVO_DADOS, parse_dates=["data"])


def listar_estados():
    """Siglas e nomes dos estados presentes nos dados, em ordem alfabética."""
    siglas = sorted(carregar_dados()["estado"].unique())
    return [{"sigla": s, "nome": NOMES_ESTADOS.get(s, s)} for s in siglas]


def periodo_disponivel():
    """Primeira e última data com dados."""
    datas = carregar_dados()["data"]
    return {"inicio": datas.min().date(), "fim": datas.max().date()}


def filtrar(estado=None, inicio=None, fim=None):
    """Devolve só as linhas do estado e período pedidos (todos são opcionais)."""
    df = carregar_dados()
    if estado:
        df = df[df["estado"] == estado]
    if inicio:
        df = df[df["data"] >= pd.Timestamp(inicio)]
    if fim:
        df = df[df["data"] <= pd.Timestamp(fim)]
    return df


def para_csv(df):
    """Converte os dados em um CSV que abre direto no Excel em português.

    Usa ";" como separador, vírgula nos decimais, datas dd/mm/aaaa e UTF-8 com
    BOM (sem o BOM, o Excel mostra os acentos errados).
    """
    tabela = df.rename(columns={"produto": "combustivel", "quantidade": "coletas"})
    texto = tabela.to_csv(index=False, sep=";", decimal=",", date_format="%d/%m/%Y")
    return texto.encode("utf-8-sig")
