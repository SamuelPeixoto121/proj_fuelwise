"""Testes da exportação dos dados em CSV."""

import pandas as pd

from app.servicos.dados import para_csv


def test_csv_no_formato_do_excel_brasileiro():
    df = pd.DataFrame({
        "data": pd.to_datetime(["2026-10-30"]),
        "regiao": ["SE"],
        "estado": ["SP"],
        "produto": ["etanol"],
        "preco_medio": [4.08],
        "quantidade": [12],
    })
    conteudo = para_csv(df)

    # Começa com o BOM do UTF-8, para o Excel reconhecer os acentos
    assert conteudo.startswith("﻿".encode("utf-8"))
    linhas = conteudo.decode("utf-8-sig").splitlines()
    assert linhas[0] == "data;regiao;estado;combustivel;preco_medio;coletas"
    assert linhas[1] == "30/10/2026;SE;SP;etanol;4,08;12"
