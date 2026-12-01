# FuelWise — Etanol ou Gasolina?

Aplicação web **full stack** que analisa os preços públicos de combustíveis no Brasil (dados da ANP) e responde a pergunta: **"Vale mais a pena abastecer com etanol ou gasolina?"**

Projeto de portfólio do Samuel (estudante de Ciência da Computação, buscando primeiro estágio). O objetivo é mostrar: **Python + Pandas** (tratamento de dados), **API REST com FastAPI**, **front-end em React** e **deploy no Render**.

---

## Como trabalhar comigo (IMPORTANTE)

- Sou iniciante em Python para back-end: **explique cada passo de forma simples e direta**. Já conheço Node/Express, MVC e React, então pode fazer comparações com eles.
- Uso **Windows + VS Code + PowerShell**. Sempre forneça os **comandos exatos de PowerShell**.
- **No meu PC o comando `python` não funciona fora do ambiente virtual** (o Windows abre a Microsoft Store). Use **`py`** (Python 3.13) para criar o venv: `py -m venv venv`. Depois de ativar o venv (`.\venv\Scripts\Activate.ps1`), `python` e `pip` funcionam normalmente.
- Lembre que o venv precisa ser **ativado em cada terminal novo** (o prompt deve começar com `(venv)`).
- Para **iniciar o back-end** existe `backend/main.py` (ponto de entrada com `if __name__ == "__main__": uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)`). Formas de rodar:
  - dentro de `backend/`, com o venv ativado: **`python main.py`**
  - na raiz, sem ativar nada: **`npm start`** (o `package.json` da raiz chama `cd backend && venv\\Scripts\\python main.py`)
  - A partir da Etapa 4: `npm run dev` na raiz inicia back + front juntos.
- Ao substituir um arquivo de código, forneça o **arquivo completo**.
- **Não refaça o que já funciona.** Prefira alterações pontuais em vez de reconstruir arquivos inteiros.
- Trabalhe **uma etapa por vez** (lista abaixo). Ao final de cada etapa: **testar → commit → esperar minha confirmação** antes de seguir.
- Mensagens de commit em **português do Brasil**.
- Comentários no código, nomes de variáveis/funções e textos da interface em **português do Brasil**.

---

## Stack

**Back-end** (pasta `backend/`)
- Python 3.13 com ambiente virtual (`venv`)
- FastAPI (API REST) + Uvicorn (servidor)
- Pandas (carregar, limpar e calcular os dados)
- Pytest (testes)

**Front-end** (pasta `frontend/`)
- React + Vite, em **JavaScript**
- Recharts (gráficos)
- CSS puro com variáveis (sem framework de CSS)

**Outros**
- Git + GitHub (um único repositório com as duas pastas)
- Deploy: **Render**, um único Web Service (o FastAPI serve a API e o build do React)
- **Sem banco de dados** na versão mínima: o back-end lê um CSV já limpo com Pandas e mantém os dados em memória.

---

## Regra de negócio principal

O etanol compensa quando custa **até 70% do preço da gasolina**.

```
relacao = preco_etanol / preco_gasolina
se relacao <= 0.70 → etanol compensa
senão → gasolina compensa
```

- O valor 0.70 fica em **uma constante única** no back-end (`LIMITE_ETANOL = 0.70` em `backend/app/config.py`).
- **Todo cálculo é feito no back-end.** O front-end só exibe o que a API devolve (incluindo o limite, para desenhar a linha dos 70%).

---

## Fonte de dados

- Série histórica de preços de combustíveis da **ANP** (Agência Nacional do Petróleo), disponível no portal de dados abertos do governo.
- Os arquivos originais são **grandes**. O GitHub não aceita arquivos acima de 100 MB, então:
  - Arquivos brutos ficam em `backend/dados/brutos/` e **não vão para o Git** (estão no `.gitignore`).
  - O script `backend/scripts/preparar_dados.py` lê os brutos, filtra só o necessário (gasolina comum e etanol; período recente, ex.: últimos 2 anos), limpa e salva `backend/dados/precos_limpos.csv`.
  - Só o CSV limpo vai para o Git e é usado pela API.
- Antes de escrever o script, **explorar os dados** no Pandas (colunas, tipos, valores vazios, formato de datas e números com vírgula, separador `;`, codificação).

---

## API (back-end)

Todas as rotas começam com `/api` e devolvem JSON. Números vão **sem formatação** (ex.: `5.89`, `0.68`); quem formata no padrão brasileiro é o front-end.

| Rota | O que devolve | Filtros (query) |
|---|---|---|
| `GET /api/estados/lista` | Lista de estados disponíveis (para o filtro) | — |
| `GET /api/resumo` | Preço médio da gasolina, do etanol, relação e se o etanol compensa | `estado`, `inicio`, `fim` |
| `GET /api/estados` | Relação etanol/gasolina por estado + se compensa | `inicio`, `fim` |
| `GET /api/historico` | Preço médio por período (semana ou mês) de cada combustível | `estado`, `inicio`, `fim` |
| `GET /api/calcular` | Relação e qual compensa, a partir de dois preços | `etanol`, `gasolina` (obrigatórios) |
| `GET /api/config` | O limite usado (`0.70`) | — |

- Validar parâmetros (ex.: preço negativo ou zero na calculadora → erro 422 com mensagem clara).
- **CORS** liberado apenas para a URL do front-end, lida de uma variável de ambiente (`FRONTEND_URL`), com `http://localhost:5173` como padrão em desenvolvimento.
- A documentação automática do FastAPI (`/docs`) deve funcionar: usar para testar cada rota.

---

## Funcionalidades (front-end)

### Versão mínima
1. **Indicadores no topo (cards):** preço médio da gasolina, preço médio do etanol, relação (%) e qual compensa.
2. **Gráfico de barras:** relação etanol/gasolina por estado, destacando onde o etanol compensa.
3. **Gráfico de linha:** evolução dos preços ao longo do tempo.
4. **Filtros:** estado e período, atualizando indicadores e gráficos.
5. **Calculadora:** usuário digita os dois preços e vê qual compensa (usa `/api/calcular`).
6. Estados de **carregando** e **erro** em toda chamada à API (o Render gratuito pode demorar para "acordar" o back-end: mostrar mensagem amigável como "Carregando dados, isso pode levar alguns segundos...").

### Extras (só depois da versão mínima publicada)
- Mapa do Brasil colorido por estado.
- Destaque de São Paulo comparado com a média nacional.
- Botão para baixar os dados filtrados (CSV).
- Banco de dados (PostgreSQL ou MySQL) no lugar do CSV, para praticar SQL.

---

## Estrutura de pastas

```
proj_fuelwise/
├── backend/
│   ├── main.py                # ponto de entrada: "python main.py" liga o servidor (uvicorn)
│   ├── app/
│   │   ├── main.py            # cria o app FastAPI, CORS, inclui as rotas
│   │   ├── config.py          # LIMITE_ETANOL, FRONTEND_URL, caminhos
│   │   ├── rotas/
│   │   │   └── combustiveis.py   # rotas /api/... (como os "routes" do Express)
│   │   └── servicos/
│   │       ├── dados.py       # carrega o CSV limpo com Pandas (uma vez só)
│   │       └── calculos.py    # regra dos 70%, médias, agrupamentos
│   ├── scripts/
│   │   └── preparar_dados.py  # brutos da ANP → precos_limpos.csv
│   ├── dados/
│   │   ├── brutos/            # NÃO vai para o Git
│   │   └── precos_limpos.csv
│   ├── testes/
│   │   └── test_calculos.py
│   ├── venv/                  # NÃO vai para o Git
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── servicos/
│   │   │   └── api.js         # todas as chamadas à API ficam aqui
│   │   ├── componentes/
│   │   │   ├── Indicadores.jsx
│   │   │   ├── Filtros.jsx
│   │   │   ├── GraficoEstados.jsx
│   │   │   ├── GraficoHistorico.jsx
│   │   │   ├── Calculadora.jsx
│   │   │   └── TabelaDados.jsx
│   │   ├── estilo/
│   │   │   └── cores.js       # cores dos gráficos
│   │   ├── utils/
│   │   │   └── formatar.js    # formatar R$ e % no padrão brasileiro
│   │   ├── index.css          # variáveis CSS e estilos gerais
│   │   └── App.jsx
│   ├── .env                   # VITE_API_URL (NÃO vai para o Git)
│   └── package.json
├── package.json               # atalhos: "npm start" (back-end) e, a partir da Etapa 4, "npm run dev" (back + front)
├── .gitignore                 # venv/, __pycache__/, node_modules/, dist/, .env, backend/dados/brutos/
├── README.md
└── CLAUDE.md
```

- O front-end lê a URL da API de `import.meta.env.VITE_API_URL` (em desenvolvimento: `http://localhost:8000`).
- Componentes não fazem `fetch` direto: sempre usam funções de `servicos/api.js`.

---

## Padrão visual

Siga estas regras em **toda** a interface. Elas garantem um visual limpo, consistente e legível também para pessoas daltônicas.

### Cores (já testadas para daltonismo, não trocar)

```js
// frontend/src/estilo/cores.js
export const COR_GASOLINA = "#f47230";        // laranja
export const COR_ETANOL = "#257de0";          // azul
export const COR_TEXTO = "#191919";
export const COR_TEXTO_SECUNDARIO = "#666666"; // eixos, legendas, subtítulos
export const COR_GRADE = "#e7e7e7";            // linhas de grade bem claras
export const COR_EIXO = "#c2c2c2";
export const COR_LINHA_LIMITE = "#666666";     // linha de referência dos 70%
```

E no `index.css`:

```css
:root {
  --cor-fundo: #f9f9f9;        /* fundo da página */
  --cor-superficie: #ffffff;   /* fundo dos cards e gráficos */
  --cor-texto: #191919;
  --cor-texto-secundario: #666666;
  --cor-borda: rgba(11, 11, 11, 0.10);
  --cor-gasolina: #f47230;
  --cor-etanol: #257de0;
  --fonte: system-ui, -apple-system, "Segoe UI", sans-serif;
}
```

- **Gasolina é sempre laranja e etanol é sempre azul**, em todos os gráficos, cards e na calculadora. A cor segue o combustível, nunca a posição.
- **Não usar verde e laranja** para os combustíveis: essa dupla falhou no teste de daltonismo.
- Textos (títulos, valores, rótulos) usam a cor de texto, **nunca** a cor do combustível. A cor aparece numa marcação ao lado (bolinha, borda, barra).
- O laranja tem pouco contraste no fundo branco, então todo gráfico deve ter **legenda ou rótulo visível**, nunca só a cor.
- Tema claro fixo. Layout responsivo (funcionar bem no celular).

### Cada gráfico (Recharts)

| Elemento | Como fazer | Regras |
|---|---|---|
| Indicadores | Cards (não é gráfico) | Valores em R$ no formato brasileiro (R$ 5,89). Relação em % (68%). |
| Etanol compensa por estado | `BarChart` com `layout="vertical"` (barras horizontais), ordenado da menor para a maior relação | Cada barra com `<Cell>`: azul se o etanol compensa, laranja se a gasolina compensa. `<ReferenceLine>` tracejada no limite (0.70) com rótulo "Limite 70%". Legenda "Etanol compensa" / "Gasolina compensa". |
| Evolução dos preços | `LineChart`, uma `<Line>` por combustível | `strokeWidth={2}`, sem bolinhas em todos os pontos (`dot={false}`). **Um único eixo Y** em R$ (nunca dois eixos Y). Legenda visível. |
| Mapa (extra) | Mapa por estado | Escala de cor **divergente com o centro (cinza) em 70%**: azul abaixo (etanol compensa), vermelho acima. Legenda da escala explicando isso. |

### Regras gerais para todos os gráficos

- Fundo branco, `CartesianGrid` em `COR_GRADE` (só linhas horizontais ou só verticais, não as duas), eixos em `COR_EIXO`, textos dos eixos em `COR_TEXTO_SECUNDARIO`.
- **Tooltip ao passar o mouse** em todos os gráficos, com valores formatados no padrão brasileiro usando as funções de `utils/formatar.js` (baseadas em `Intl.NumberFormat("pt-BR")`).
- Usar `ResponsiveContainer` para os gráficos se adaptarem à largura da tela.
- Títulos curtos que digam a conclusão quando possível (ex.: "Etanol compensa em 9 estados").
- Não colocar número em cima de todos os pontos; rótulos só onde ajudam.
- Sem efeitos 3D, sombras pesadas ou gradientes decorativos.
- Abaixo de cada gráfico, um botão "Ver dados" que mostra/esconde a tabela (`TabelaDados.jsx`) com os valores do gráfico.

---

## Deploy no Render

**Um serviço só — Web Service (Python)**: o FastAPI serve a API em `/api/...` e o build do React (`frontend/dist`) em `/`.
- Root Directory: *(vazio, raiz do repositório)*
- Build Command: `pip install -r backend/requirements.txt && npm --prefix frontend install && npm --prefix frontend run build`
- Start Command: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health Check Path: `/api/status`
- Variáveis de ambiente: `PYTHON_VERSION=3.13.2` e `NODE_VERSION=22.12.0` (o Vite precisa de Node 20.19+)
- **Não** definir `VITE_API_URL` em produção: vazia, o front chama a API no mesmo endereço (`/api/...`). `FRONTEND_URL` (CORS) só é usada em desenvolvimento, quando o front roda no Vite (porta 5173).
- Como funciona: `backend/app/config.py` define `PASTA_FRONTEND_DIST`; `backend/app/main.py` monta `StaticFiles(..., html=True)` em `/` depois de todas as rotas, só se a pasta `dist` existir.

No plano gratuito o serviço "dorme" depois de um tempo sem acessos; a primeira requisição pode demorar. O front-end trata isso com a mensagem de carregamento.

---

## Etapas

Cada etapa termina com **teste + commit**.

1. **Reorganizar o projeto para full stack.** O projeto começou com Streamlit (já existe `venv/` na raiz, `app.py` de teste e um commit). Agora:
   - apagar `app.py` e o `venv/` da raiz (o venv não pode ser movido, precisa ser recriado);
   - criar a pasta `backend/`, criar o venv dentro dela com `py -m venv venv`, instalar `fastapi uvicorn pandas pytest` e gerar o `requirements.txt` (sem streamlit);
   - criar `app/main.py` com uma rota de teste `GET /api/status`;
   - atualizar o `.gitignore`;
   - testar com `uvicorn app.main:app --reload` e abrir `http://localhost:8000/docs`.
2. **Dados:** baixar os dados da ANP, explorar, escrever `scripts/preparar_dados.py` e gerar `dados/precos_limpos.csv`.
3. **API:** `config.py`, `servicos/` e `rotas/`, uma rota por vez, testando cada uma no `/docs`. Testes com Pytest para a regra dos 70% e para a calculadora (`pytest` dentro de `backend/`).
4. **Front-end base:** criar o projeto com Vite (React + JavaScript) em `frontend/`, instalar Recharts, criar `index.css`, `estilo/cores.js`, `utils/formatar.js`, `servicos/api.js` e configurar CORS no back-end. No `package.json` da **raiz** (que já existe com o script `start`), instalar `concurrently` como dependência de desenvolvimento e adicionar os scripts, **mantendo o `start`**:
   - `"dev:back": "cd backend && venv\\Scripts\\python main.py"`
   - `"dev:front": "npm --prefix frontend run dev"`
   - `"dev": "concurrently -n back,front \"npm run dev:back\" \"npm run dev:front\""`

   Assim `npm run dev` na raiz inicia os dois. Teste: a página mostra o resultado de `/api/status`.
5. **Indicadores:** cards com os dados de `/api/resumo`, com estados de carregando e erro.
6. **Gráficos:** um de cada vez, seguindo a seção "Padrão visual", cada um com "Ver dados".
7. **Filtros:** estado e período, atualizando indicadores e gráficos.
8. **Calculadora.**
9. **README:** descrição, prints da tela, link do site, arquitetura (front + back), como rodar localmente (back e front), rotas da API, tecnologias.
10. **Deploy no Render:** um único Web Service (FastAPI servindo a API e o build do React); testar o site publicado.
11. **Extras** (opcional).

---

## Status atual

- [x] Etapa 1: Reorganizar para full stack *(o setup inicial com Streamlit já foi feito e commitado; falta migrar)*
- [x] Etapa 2: Dados
- [x] Etapa 3: API
- [x] Etapa 4: Front-end base
- [x] Etapa 5: Indicadores
- [x] Etapa 6: Gráficos
- [x] Etapa 7: Filtros
- [x] Etapa 8: Calculadora
- [x] Etapa 9: README
- [x] Etapa 10: Deploy no Render
- [ ] Etapa 11: Extras

> Ao concluir uma etapa, marque-a aqui com `[x]`.