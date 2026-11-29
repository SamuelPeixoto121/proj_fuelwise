"""
Prepara os dados da ANP para a API.

Lê os arquivos brutos (dados/brutos/*.csv), mantém só gasolina comum e etanol
dos últimos 24 meses, limpa e agrupa por dia + estado + combustível.
Resultado: dados/precos_limpos.csv (pequeno, vai para o Git).

Como rodar (com o venv ativado, dentro de backend/):
    python scripts/preparar_dados.py
"""

from pathlib import Path

import pandas as pd

# Caminhos relativos a este arquivo (funciona de qualquer pasta)
PASTA_BACKEND = Path(__file__).resolve().parent.parent
PASTA_BRUTOS = PASTA_BACKEND / "dados" / "brutos"
ARQUIVO_SAIDA = PASTA_BACKEND / "dados" / "precos_limpos.csv"

MESES_MANTIDOS = 24

# Nome do produto na ANP → nome usado no projeto
PRODUTOS = {"GASOLINA": "gasolina", "ETANOL": "etanol"}

# Só as colunas que vamos usar (as outras têm endereço, CNPJ etc.)
COLUNAS = {
    "Regiao - Sigla": "regiao",
    "Estado - Sigla": "estado",
    "Produto": "produto",
    "Data da Coleta": "data",
    "Valor de Venda": "preco",
    "Unidade de Medida": "unidade",
}


def carregar_brutos():
    """Lê todos os CSVs da ANP e junta em uma única tabela."""
    arquivos = sorted(PASTA_BRUTOS.glob("*.csv"))
    if not arquivos:
        raise FileNotFoundError(f"Nenhum CSV encontrado em {PASTA_BRUTOS}")

    partes = []
    for arquivo in arquivos:
        print(f"Lendo {arquivo.name}...")
        # Formato da ANP: separador ";", UTF-8 com BOM, tudo lido como texto
        df = pd.read_csv(
            arquivo,
            sep=";",
            encoding="utf-8-sig",
            usecols=list(COLUNAS),
            dtype=str,
        )
        partes.append(df.rename(columns=COLUNAS))
    return pd.concat(partes, ignore_index=True)


def limpar(df):
    """Filtra os combustíveis, converte tipos e remove linhas inválidas."""
    # Descarta linhas totalmente vazias que existem nos arquivos da ANP
    df = df.dropna(how="all")

    # Só gasolina comum e etanol, vendidos por litro
    df = df[df["produto"].isin(PRODUTOS) & (df["unidade"] == "R$ / litro")].copy()
    df["produto"] = df["produto"].map(PRODUTOS)

    # Datas no formato dd/mm/aaaa e preços com vírgula decimal ("5,89")
    df["data"] = pd.to_datetime(df["data"], format="%d/%m/%Y", errors="coerce")
    df["preco"] = pd.to_numeric(df["preco"].str.replace(",", "."), errors="coerce")

    df = df.dropna(subset=["data", "preco", "estado"])
    df = df[df["preco"] > 0]
    return df.drop(columns="unidade")


def filtrar_periodo(df):
    """Mantém só os últimos MESES_MANTIDOS meses completos de dados."""
    ultimo_mes = df["data"].max().to_period("M")
    primeiro_mes = ultimo_mes - (MESES_MANTIDOS - 1)
    return df[df["data"] >= primeiro_mes.start_time]


def agrupar(df):
    """Uma linha por dia + estado + combustível, com média e nº de coletas.

    A 'quantidade' permite à API calcular médias ponderadas corretas
    (ex.: média do Brasil, em que estados com mais postos pesam mais).
    """
    agrupado = (
        df.groupby(["data", "regiao", "estado", "produto"])["preco"]
        .agg(preco_medio="mean", quantidade="count")
        .reset_index()
    )
    agrupado["preco_medio"] = agrupado["preco_medio"].round(4)
    return agrupado.sort_values(["data", "estado", "produto"])


def main():
    df = carregar_brutos()
    print(f"Linhas brutas: {len(df):,}")

    df = limpar(df)
    df = filtrar_periodo(df)
    print(f"Linhas de gasolina e etanol no período: {len(df):,}")

    final = agrupar(df)
    final.to_csv(ARQUIVO_SAIDA, index=False, date_format="%Y-%m-%d")

    tamanho_kb = ARQUIVO_SAIDA.stat().st_size / 1024
    print(f"\nSalvo: {ARQUIVO_SAIDA} ({len(final):,} linhas, {tamanho_kb:.0f} KB)")
    print(f"Período: {final['data'].min():%d/%m/%Y} a {final['data'].max():%d/%m/%Y}")
    print(f"Estados: {final['estado'].nunique()}")


if __name__ == "__main__":
    main()
