"""Testes da regra dos 70% e dos cálculos de média.

Como rodar (com o venv ativado, dentro de backend/):
    pytest
"""

import pandas as pd
import pytest

from app.config import LIMITE_ETANOL
from app.servicos.calculos import calcular_relacao, comparar_com_brasil, medias_por_combustivel


def test_limite_e_70_por_cento():
    assert LIMITE_ETANOL == 0.70


def test_etanol_compensa_abaixo_do_limite():
    resultado = calcular_relacao(preco_etanol=4.00, preco_gasolina=6.00)
    assert resultado["relacao"] == pytest.approx(0.6667)
    assert resultado["etanol_compensa"] is True
    assert resultado["compensa"] == "etanol"


def test_gasolina_compensa_acima_do_limite():
    resultado = calcular_relacao(preco_etanol=4.50, preco_gasolina=6.00)
    assert resultado["relacao"] == 0.75
    assert resultado["etanol_compensa"] is False
    assert resultado["compensa"] == "gasolina"


def test_exatamente_70_por_cento_etanol_compensa():
    # 4.20 / 6.00 dá 0.7000000000000001 sem arredondar; a regra diz "até 70%"
    resultado = calcular_relacao(preco_etanol=4.20, preco_gasolina=6.00)
    assert resultado["relacao"] == 0.70
    assert resultado["etanol_compensa"] is True


def test_logo_acima_de_70_por_cento_gasolina_compensa():
    resultado = calcular_relacao(preco_etanol=4.21, preco_gasolina=6.00)
    assert resultado["etanol_compensa"] is False


def test_media_ponderada_pela_quantidade_de_coletas():
    # Estado A: 10 postos a R$ 6,00 | Estado B: 2 postos a R$ 7,00
    # Média simples seria 6,50; ponderada = (10*6 + 2*7) / 12 = 6,1667
    df = pd.DataFrame({
        "produto": ["gasolina", "gasolina"],
        "preco_medio": [6.00, 7.00],
        "quantidade": [10, 2],
    })
    medias = medias_por_combustivel(df)
    assert medias["gasolina"] == pytest.approx(6.1667, abs=0.0001)


def test_comparar_estado_com_brasil():
    # Estado: gasolina 6,00 e etanol 4,00 | Brasil: gasolina 6,50 e etanol 4,90
    def tabela(gasolina, etanol):
        return pd.DataFrame({
            "data": pd.to_datetime(["2026-01-01", "2026-01-01"]),
            "produto": ["gasolina", "etanol"],
            "preco_medio": [gasolina, etanol],
            "quantidade": [1, 1],
        })

    resultado = comparar_com_brasil(tabela(6.00, 4.00), tabela(6.50, 4.90))
    assert resultado["diferenca"]["preco_gasolina"] == -0.50  # mais barata no estado
    assert resultado["diferenca"]["preco_etanol"] == -0.90
    # relação: 0.6667 no estado e 0.7538 no Brasil
    assert resultado["diferenca"]["relacao"] == pytest.approx(-0.0871)
    assert resultado["local"]["compensa"] == "etanol"
    assert resultado["brasil"]["compensa"] == "gasolina"
