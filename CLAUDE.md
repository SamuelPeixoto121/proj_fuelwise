FuelWise — Etanol ou Gasolina?

Dashboard interativo em Python que analisa os preços públicos de combustíveis no Brasil (dados da ANP) e responde a pergunta: "Vale mais a pena abastecer com etanol ou gasolina?"

Projeto de portfólio do Samuel (estudante de Ciência da Computação, buscando primeiro estágio). O objetivo é mostrar tratamento de dados (Pandas), visualização (Plotly) e publicação online (Streamlit Community Cloud).

Como trabalhar comigo (IMPORTANTE)
Sou iniciante em projetos de dados: explique cada passo de forma simples e direta.
Uso Windows + VS Code + PowerShell. Sempre forneça os comandos exatos de PowerShell.
Ao substituir um arquivo de código, forneça o arquivo completo.
Não refaça o que já funciona. Prefira alterações pontuais em vez de reconstruir arquivos inteiros.
Trabalhe uma etapa por vez (lista abaixo). Ao final de cada etapa: testar → commit → esperar minha confirmação antes de seguir.
Mensagens de commit em português do Brasil.
Comentários no código e textos da interface em português do Brasil.
Stack
Python 3 com ambiente virtual (venv)
Streamlit (interface do dashboard)
Pandas (carregar e limpar os dados)
Plotly (gráficos interativos)
Git + GitHub
Publicação: Streamlit Community Cloud
Regra de negócio principal

O etanol compensa quando custa até 70% do preço da gasolina.

relacao = preco_etanol / preco_gasolina
se relacao <= 0.70 → etanol compensa
senão → gasolina compensa

O valor 0.70 deve ficar em uma constante única (ex.: LIMITE_ETANOL = 0.70), para ser fácil de ajustar.

Fonte de dados
Série histórica de preços de combustíveis da ANP (Agência Nacional do Petróleo), disponível no portal de dados abertos do governo.
Os arquivos originais são grandes. O GitHub não aceita arquivos acima de 100 MB, então:
Filtrar só o necessário (gasolina comum e etanol; período recente, ex.: últimos 2 anos).
Salvar uma versão reduzida e limpa em dados/ e usar essa no app.
Antes de criar gráficos, explorar os dados no Pandas (colunas, tipos, valores vazios, formato de datas e de números com vírgula).
Funcionalidades
Versão mínima (fazer primeiro)
Indicadores no topo: preço médio da gasolina, preço médio do etanol, relação etanol/gasolina (%) e se o etanol compensa.
Gráfico de barras: relação etanol/gasolina por estado, destacando onde o etanol compensa (abaixo de 70%).
Gráfico de linha: evolução dos preços ao longo do tempo.
Filtros na barra lateral: estado e período.
Extras (só depois da versão mínima pronta)
Calculadora: usuário digita os dois preços e vê qual compensa.
Mapa do Brasil colorido por estado.
Destaque de São Paulo comparado com a média nacional.
Botão para baixar os dados filtrados.
Estrutura de pastas
proj_fuelwise/
├── app.py              # tela principal do dashboard
├── .streamlit/
│   └── config.toml     # tema visual do Streamlit
├── src/
│   ├── dados.py        # carregar e limpar os dados
│   ├── estilo.py       # cores e padrão visual dos gráficos
│   └── graficos.py     # funções que criam os gráficos
├── dados/              # CSV reduzido e limpo
├── requirements.txt
├── README.md
├── CLAUDE.md
└── .gitignore          # deve conter venv/ e __pycache__/

Manter o app.py curto: a lógica de dados fica em src/dados.py e os gráficos em src/graficos.py.

Padrão visual (usar a partir da Etapa 3)

Siga estas regras em todos os gráficos. Elas garantem um visual limpo, consistente e legível também para pessoas daltônicas.

Cores (já testadas para daltonismo, não trocar)

Guardar tudo em src/estilo.py e importar nos gráficos. Nunca escrever cores soltas no meio do código.

python
# src/estilo.py
COR_GASOLINA = "#f47230"   # laranja
COR_ETANOL = "#257de0"     # azul
COR_TEXTO = "#191919"
COR_TEXTO_SECUNDARIO = "#666666"  # eixos, legendas, subtítulos
COR_GRADE = "#e7e7e7"             # linhas de grade bem claras
COR_EIXO = "#c2c2c2"
COR_LINHA_70 = "#666666"          # linha de referência dos 70%
FONTE = 'system-ui, -apple-system, "Segoe UI", sans-serif'
Gasolina é sempre laranja e etanol é sempre azul, em todos os gráficos, indicadores e na calculadora. A cor segue o combustível, nunca a posição.
Não usar verde e laranja para os combustíveis: essa dupla falhou no teste de daltonismo.
Textos (títulos, valores, rótulos) usam COR_TEXTO ou COR_TEXTO_SECUNDARIO, nunca a cor do combustível.
O laranja tem pouco contraste no fundo branco, então todo gráfico deve ter legenda ou rótulo visível, nunca só a cor.
Tema do Streamlit
toml
# .streamlit/config.toml
[theme]
base = "light"
primaryColor = "#257de0"
backgroundColor = "#ffffff"
secondaryBackgroundColor = "#f9f9f9"
textColor = "#191919"
font = "sans serif"

Tema claro fixo, para os gráficos sempre combinarem com o fundo.

Cada gráfico
Gráfico	Tipo	Regras
Indicadores	st.metric (não é gráfico)	Valores em R$ no formato brasileiro (R$ 5,89). Relação em % (ex.: 68%).
Etanol compensa por estado	Barras horizontais, ordenadas da menor para a maior relação	Barra azul se o etanol compensa (≤ 70%), laranja se a gasolina compensa. Linha vertical tracejada em 70% com rótulo "Limite 70%". Legenda dizendo "Etanol compensa" / "Gasolina compensa".
Evolução dos preços	Linhas, uma por combustível	Linhas com espessura 2. Um único eixo Y em R$ (nunca dois eixos Y). Legenda + nome do combustível no fim de cada linha.
Mapa (extra)	Mapa por estado	Escala de cor divergente com o centro (cinza) em 70%: azul abaixo (etanol compensa), vermelho acima. Legenda da escala explicando isso.
Regras gerais para todos os gráficos Plotly
Fundo branco, linhas de grade em COR_GRADE, eixos em COR_EIXO, fonte FONTE.
Tooltip ao passar o mouse em todos os gráficos, com valores em formato brasileiro (R$ 5,89 e 68%). Nos gráficos de linha usar hovermode="x unified".
Títulos curtos que digam a conclusão quando possível (ex.: "Etanol compensa em 9 estados").
Não colocar número em cima de todos os pontos; rótulos só onde ajudam.
Sem efeitos 3D, sombras ou gradientes decorativos.
Abaixo de cada gráfico, um st.expander("Ver dados") com a tabela (st.dataframe) dos valores mostrados.
Criar uma função auxiliar em src/estilo.py (ex.: aplicar_estilo(fig)) que aplica fundo, fonte, grade e margens, e chamar essa função em todo gráfico, em vez de repetir as configurações.
Etapas

Cada etapa termina com teste + commit.

Configuração: criar venv, instalar streamlit pandas plotly, gerar requirements.txt, .gitignore, app.py simples rodando com streamlit run app.py, git init e primeiro commit.
Dados: baixar os dados da ANP, explorar, limpar e salvar a versão reduzida em dados/.
Indicadores: criar src/estilo.py e .streamlit/config.toml (seção "Padrão visual") e depois os números no topo da tela.
Gráficos: um de cada vez, seguindo a seção "Padrão visual".
Filtros: barra lateral atualizando indicadores e gráficos.
Organização: garantir a separação em src/.
README: descrição, print da tela, como rodar localmente, tecnologias usadas.
Publicação: subir no GitHub e publicar no Streamlit Community Cloud.
Extras (opcional).
Status atual
[x] Etapa 1: Configuração
[ ] Etapa 2: Dados
[ ] Etapa 3: Indicadores
[ ] Etapa 4: Gráficos
[ ] Etapa 5: Filtros
[ ] Etapa 6: Organização
[ ] Etapa 7: README
[ ] Etapa 8: Publicação
[ ] Etapa 9: Extras

Ao concluir uma etapa, marque-a aqui com [x].