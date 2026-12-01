# ⛽ FuelWise — Etanol ou Gasolina?

Aplicação web full stack que analisa os preços públicos de combustíveis no Brasil, com dados da **ANP** (Agência Nacional do Petróleo), e responde a pergunta:

> **Vale mais a pena abastecer com etanol ou gasolina?**

🔗 **Site:** https://fuelwise-7jpy.onrender.com

> Hospedado no plano gratuito do Render: se o site ficou um tempo sem acessos, o primeiro carregamento pode levar cerca de 1 minuto.

![Tela do FuelWise com São Paulo selecionado](docs/imagens/tela-completa.png)

---

## A regra dos 70%

O etanol rende menos que a gasolina (cerca de 70% da autonomia). Por isso ele só compensa quando custa **até 70% do preço da gasolina**:

```
relação = preço do etanol ÷ preço da gasolina

relação ≤ 70%  →  etanol compensa
relação > 70%  →  gasolina compensa
```

Exemplo: etanol a R$ 4,29 e gasolina a R$ 6,19 → relação de 69,3% → **etanol compensa**.

## Funcionalidades

- **Indicadores:** preço médio da gasolina e do etanol, relação (%) e qual combustível compensa.
- **Evolução dos preços:** gráfico de linhas por semana ou por mês.
- **Etanol compensa por estado:** gráfico de barras dos 27 estados, com a linha do limite de 70%.
- **Estado × Brasil:** São Paulo (ou o estado escolhido no filtro) comparado com a média nacional: preços, relação e diferenças.
- **Mapa do Brasil:** cada estado colorido por uma escala divergente, cinza no limite de 70%, azul onde o etanol compensa e vermelho onde a gasolina compensa.
- **Filtros:** estado e período, atualizando indicadores e gráficos.
- **Baixar dados (CSV):** os dados do filtro atual em um arquivo que abre direto no Excel (separador `;`, vírgula nos decimais e acentos corretos).
- **Calculadora:** digite os preços do seu posto e veja qual compensa.
- **"Ver dados":** cada gráfico tem uma tabela com os valores mostrados.
- **Acessível e responsivo:** cores testadas para daltonismo (azul e laranja), legendas com texto e layout que funciona no celular.

| Calculadora | Celular |
|---|---|
| ![Calculadora](docs/imagens/calculadora.png) | <img src="docs/imagens/celular.png" alt="Tela no celular" width="260"> |

---

## Arquitetura

O projeto é dividido em **back-end** (API em Python) e **front-end** (React). Todo cálculo, incluindo a regra dos 70%, é feito no back-end; o front-end só exibe e formata os dados no padrão brasileiro.

Em produção, tudo roda em **um único serviço**: o FastAPI responde as rotas `/api/...` e também entrega os arquivos do React (pasta `frontend/dist`) em `/`. Assim o site e a API ficam no mesmo endereço.

```mermaid
flowchart LR
    A[(CSVs brutos da ANP<br/>~300 MB)] -->|scripts/preparar_dados.py<br/>Pandas| B[(precos_limpos.csv<br/>725 KB)]
    B -->|lido uma vez,<br/>fica em memória| C
    subgraph R[Render: um único Web Service]
        C[API FastAPI<br/>/api/...]
        D[Build do React<br/>servido em /]
    end
    D -->|fetch /api/...| C
    E((Usuário)) --> D
```

| Camada | Pasta | Responsabilidade |
|---|---|---|
| Preparação dos dados | `backend/scripts/` | Lê os arquivos da ANP, filtra, limpa e agrupa |
| Serviços | `backend/app/servicos/` | Carrega o CSV e faz os cálculos (regra dos 70%, médias) |
| Rotas | `backend/app/rotas/` | Recebe as requisições, valida os parâmetros e chama os serviços |
| Interface | `frontend/src/componentes/` | Cards, gráficos, filtros e calculadora |
| Comunicação | `frontend/src/servicos/api.js` | Todas as chamadas à API ficam em um só lugar |

---

## Dados

- **Fonte:** [Série histórica de preços de combustíveis — ANP](https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/serie-historica-de-precos-de-combustiveis) (dados abertos do governo federal).
- **Período:** 01/11/2024 a 30/10/2026 (últimos 24 meses disponíveis).
- **Combustíveis:** gasolina comum e etanol hidratado, nos 27 estados.
- **Mapa:** contorno dos estados da [malha territorial do IBGE](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3) (qualidade mínima, ~100 KB), desenhado com `d3-geo`.

**Tratamento feito com Pandas** (`backend/scripts/preparar_dados.py`):

1. Leitura dos arquivos da ANP (separador `;`, UTF-8 com BOM, preços com vírgula, datas `dd/mm/aaaa`).
2. Remoção de linhas vazias e filtro de gasolina comum e etanol.
3. Conversão de datas e preços para os tipos corretos.
4. Agrupamento por **dia + estado + combustível**, guardando o preço médio e a quantidade de coletas.

Resultado: de **1,86 milhão de linhas (~300 MB)** para **21 mil linhas (725 KB)**, leve o suficiente para o plano gratuito do Render.

---

## API

Todas as rotas começam com `/api` e devolvem JSON. A documentação interativa fica em **`/docs`** (gerada automaticamente pelo FastAPI).

| Rota | O que devolve | Parâmetros |
|---|---|---|
| `GET /api/resumo` | Preços médios, relação e qual compensa | `estado`, `inicio`, `fim` |
| `GET /api/estados` | Relação etanol/gasolina de cada estado | `inicio`, `fim` |
| `GET /api/historico` | Preço médio por semana ou mês | `estado`, `inicio`, `fim`, `periodo` (`semana` ou `mes`) |
| `GET /api/comparar` | Um estado comparado com a média do Brasil (diferenças já calculadas) | `estado` (padrão `SP`), `inicio`, `fim` |
| `GET /api/baixar` | Arquivo CSV com os dados filtrados (download) | `estado`, `inicio`, `fim` |
| `GET /api/calcular` | Qual compensa, a partir de dois preços | `etanol`, `gasolina` (obrigatórios) |
| `GET /api/estados/lista` | Siglas e nomes dos estados | — |
| `GET /api/config` | Limite usado (0.7) e período disponível | — |
| `GET /api/status` | Confirma que a API está no ar | — |

Exemplo:

```http
GET /api/calcular?etanol=4.29&gasolina=6.19
```

```json
{ "relacao": 0.6931, "etanol_compensa": true, "compensa": "etanol" }
```

Erros devolvem uma mensagem clara em português, por exemplo: `GET /api/calcular?etanol=0&gasolina=6` → **422** `{"detail": "O parâmetro 'etanol' deve ser maior que 0."}`

---

## Como rodar localmente

**Requisitos:** [Python 3.13](https://www.python.org/downloads/), [Node.js 22+](https://nodejs.org/) e Git. Os comandos abaixo são para o **PowerShell** (Windows).

### 1. Clonar o projeto

```powershell
git clone https://github.com/SamuelPeixoto121/proj_fuelwise.git
cd proj_fuelwise
```

### 2. Back-end (Python)

```powershell
cd backend
py -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd ..
```

### 3. Front-end (React)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
cd ..
```

### 4. Rodar tudo

Na raiz do projeto:

```powershell
npm install
npm run dev
```

Abra **http://localhost:5173**. O `npm run dev` inicia o back-end (porta 8000) e o front-end (porta 5173) juntos. Para iniciar só a API: `npm start`.

### Testes

```powershell
cd backend
.\venv\Scripts\Activate.ps1
pytest -v
```

Os testes cobrem a regra dos 70% (incluindo o caso exato de 70%), a média ponderada, a comparação de um estado com o Brasil e o formato do CSV para download.

### Atualizar os dados (opcional)

O CSV limpo já está no repositório. Para gerá-lo de novo, baixe os arquivos da ANP para `backend/dados/brutos/` (essa pasta não vai para o Git) e rode o script:

```powershell
cd backend
New-Item -ItemType Directory -Force dados\brutos
$base = "https://www.gov.br/anp/pt-br/centrais-de-conteudo/dados-abertos/arquivos/shpc"

# Semestres (arquivos .zip)
foreach ($s in "2024-02", "2025-01", "2025-02", "2026-01") {
    curl.exe -L -A "Mozilla/5.0" -o "dados\brutos\ca-$s.zip" "$base/dsas/ca/ca-$s.zip"
}
Get-ChildItem dados\brutos\*.zip | ForEach-Object { Expand-Archive $_ -DestinationPath dados\brutos -Force }

# Meses de 2026 ainda não publicados em semestre (os nomes variam: confira na página da ANP)
curl.exe -L -A "Mozilla/5.0" -o dados\brutos\2026-07.csv "$base/dsan/2026/07-dados-abertos-precos-gasolina-etanol.csv"
curl.exe -L -A "Mozilla/5.0" -o dados\brutos\2026-08.csv "$base/dsan/2026/08-dados-abertos-precos-2026-08-gasolina-etanol.csv"
curl.exe -L -A "Mozilla/5.0" -o dados\brutos\2026-09.csv "$base/dsan/2026/09-dados-abertos-precos-2026-09-gasolina-etanol.csv"
curl.exe -L -A "Mozilla/5.0" -o dados\brutos\2026-10.csv "$base/dsan/2026/10-gasolina-etanol.csv"

.\venv\Scripts\python scripts\preparar_dados.py
```

> O site da ANP recusa downloads sem um "User-Agent" de navegador, por isso o `-A "Mozilla/5.0"` no `curl.exe`.

---

## Decisões técnicas

- **Média ponderada:** cada linha do CSV já é uma média de vários postos. Para calcular a média de um estado ou do Brasil, cada linha pesa pela quantidade de coletas. Assim, estados com mais postos pesam mais, como na média real.
- **Precisão no limite:** no computador, `4.20 / 6.00` dá `0.7000000000000001`. A relação é arredondada antes da comparação, para que exatamente 70% conte como "etanol compensa" (há um teste para esse caso).
- **Dados em memória:** o CSV é lido uma única vez (`@lru_cache`) e as requisições seguintes usam os dados já carregados.
- **Erros padronizados:** toda resposta de erro tem o formato `{"detail": "mensagem"}` em português, inclusive os erros de validação automáticos do FastAPI.
- **Hook `useRequisicao`:** um hook React próprio centraliza carregando, erro e dados de todas as chamadas, e ignora respostas antigas quando os filtros mudam rápido.
- **Um serviço só no deploy:** o FastAPI serve o build do React com `StaticFiles`, montado depois das rotas `/api` para que elas tenham prioridade. Um único serviço gratuito no Render, sem CORS em produção.
- **CORS restrito em desenvolvimento:** quando o front roda no Vite (porta 5173), a API só aceita chamadas dessa origem (variável `FRONTEND_URL`).

---

## Tecnologias

| Back-end | Front-end | Ferramentas |
|---|---|---|
| Python 3.13 | React 19 | Git e GitHub |
| FastAPI | Vite | Render (deploy) |
| Uvicorn | Recharts | concurrently |
| Pandas | CSS puro com variáveis | oxlint |
| Pytest | d3-geo (mapa) | |

## Estrutura de pastas

```
proj_fuelwise/
├── backend/
│   ├── main.py              # liga o servidor (python main.py)
│   ├── app/
│   │   ├── main.py          # cria o app FastAPI, CORS e erros
│   │   ├── config.py        # LIMITE_ETANOL, FRONTEND_URL, caminhos
│   │   ├── rotas/           # rotas /api/...
│   │   └── servicos/        # dados.py (CSV) e calculos.py (regras)
│   ├── scripts/             # preparar_dados.py
│   ├── dados/               # precos_limpos.csv
│   ├── testes/              # testes com Pytest
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── componentes/     # Indicadores, Filtros, gráficos, mapa, Calculadora
│       ├── dados/           # contorno dos estados (GeoJSON do IBGE)
│       ├── hooks/           # useRequisicao
│       ├── servicos/        # api.js
│       ├── estilo/          # cores dos gráficos
│       └── utils/           # formatação de R$, % e datas
├── docs/imagens/            # imagens deste README
└── package.json             # atalhos npm start / npm run dev
```

---

Feito por **Samuel Peixoto** · [LinkedIn](https://www.linkedin.com/in/samuelpeixotomiranda/) · [GitHub](https://github.com/SamuelPeixoto121)
