"""Regra dos 70% e cálculos de médias (a lógica de negócio fica toda aqui)."""

import pandas as pd

from app.config import LIMITE_ETANOL

# Formato do pandas para agrupar por semana (começando na segunda) ou por mês
FREQUENCIAS = {"semana": "W-SUN", "mes": "M"}


def calcular_relacao(preco_etanol, preco_gasolina):
    """Compara os dois preços e diz qual combustível compensa.

    A relação é arredondada antes da comparação: sem isso, 4.20 / 6.00 dá
    0.7000000000000001 no computador e seria considerada acima de 70%.
    """
    # float() converte o número do pandas/numpy em número comum do Python
    relacao = round(float(preco_etanol / preco_gasolina), 4)
    etanol_compensa = relacao <= LIMITE_ETANOL
    return {
        "relacao": relacao,
        "etanol_compensa": etanol_compensa,
        "compensa": "etanol" if etanol_compensa else "gasolina",
    }


def medias_por_combustivel(df):
    """Preço médio de cada combustível, ponderado pelo nº de coletas.

    Cada linha do CSV já é uma média (de um dia e estado). Para juntar médias
    corretamente, cada uma pesa pela quantidade de postos que ela representa.
    """
    soma = (df["preco_medio"] * df["quantidade"]).groupby(df["produto"]).sum()
    quantidade = df.groupby("produto")["quantidade"].sum()
    return (soma / quantidade).to_dict()


def resumo(df):
    """Preços médios, relação e qual compensa (para os cards do topo)."""
    medias = medias_por_combustivel(df)
    gasolina, etanol = medias["gasolina"], medias["etanol"]
    return {
        "preco_gasolina": round(gasolina, 2),
        "preco_etanol": round(etanol, 2),
        **calcular_relacao(etanol, gasolina),
        "inicio": df["data"].min().date(),
        "fim": df["data"].max().date(),
    }


def relacao_por_estado(df):
    """Relação etanol/gasolina de cada estado, da menor para a maior."""
    resultado = []
    for estado, grupo in df.groupby("estado"):
        medias = medias_por_combustivel(grupo)
        if "gasolina" not in medias or "etanol" not in medias:
            continue  # estado sem preço de algum combustível no período
        resultado.append({
            "estado": estado,
            "regiao": grupo["regiao"].iloc[0],
            "preco_gasolina": round(medias["gasolina"], 2),
            "preco_etanol": round(medias["etanol"], 2),
            **calcular_relacao(medias["etanol"], medias["gasolina"]),
        })
    return sorted(resultado, key=lambda item: item["relacao"])


def historico(df, periodo="semana"):
    """Preço médio de cada combustível por semana ou por mês.

    Devolve uma linha por período: {"data": ..., "gasolina": ..., "etanol": ...},
    o formato que o Recharts espera para desenhar uma linha por combustível.
    """
    inicio_periodo = df["data"].dt.to_period(FREQUENCIAS[periodo]).dt.start_time
    ponderado = df.assign(
        periodo=inicio_periodo,
        soma=df["preco_medio"] * df["quantidade"],
    )
    totais = ponderado.groupby(["periodo", "produto"])[["soma", "quantidade"]].sum()
    medias = (totais["soma"] / totais["quantidade"]).unstack("produto").round(2)

    return [
        {
            "data": data.date(),
            "gasolina": _valor_ou_none(linha.get("gasolina")),
            "etanol": _valor_ou_none(linha.get("etanol")),
        }
        for data, linha in medias.iterrows()
    ]


def _valor_ou_none(valor):
    """Troca valor vazio (NaN) por None, que vira null no JSON."""
    return None if pd.isna(valor) else float(valor)


def comparar_com_brasil(df_estado, df_brasil):
    """Compara os preços de um estado com a média nacional.

    As diferenças são "estado menos Brasil": negativo = mais barato no estado.
    A diferença da relação vem em pontos (0.03 = 3 pontos percentuais).
    """
    estado, brasil = resumo(df_estado), resumo(df_brasil)
    return {
        "local": estado,
        "brasil": brasil,
        "diferenca": {
            "preco_gasolina": round(estado["preco_gasolina"] - brasil["preco_gasolina"], 2),
            "preco_etanol": round(estado["preco_etanol"] - brasil["preco_etanol"], 2),
            "relacao": round(estado["relacao"] - brasil["relacao"], 4),
        },
    }
