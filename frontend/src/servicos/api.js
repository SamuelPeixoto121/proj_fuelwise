// Todas as chamadas à API ficam aqui. Os componentes nunca usam fetch direto.

// Em desenvolvimento vem do arquivo .env (http://localhost:8000). Em produção fica
// vazio: o próprio FastAPI serve o site, então a API está no mesmo endereço.
const API_URL = import.meta.env.VITE_API_URL ?? "";

// Monta a URL /api/<caminho> ignorando filtros vazios: { estado: "SP", inicio: "" } → "?estado=SP"
function montarUrl(caminho, parametros = {}) {
  const query = new URLSearchParams();
  for (const [chave, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== null && valor !== "") {
      query.append(chave, valor);
    }
  }
  return `${API_URL}/api/${caminho}${query.size ? `?${query}` : ""}`;
}

// Faz um GET em /api/<caminho> e devolve o JSON (ou lança um erro com mensagem amigável)
async function requisitar(caminho, parametros = {}) {
  const url = montarUrl(caminho, parametros);

  let resposta;
  try {
    resposta = await fetch(url);
  } catch {
    // fetch só lança erro quando nem consegue falar com o servidor
    throw new Error("Não foi possível conectar à API. Tente novamente em instantes.");
  }

  if (!resposta.ok) {
    // A API sempre devolve erros como { "detail": "mensagem em português" }
    const corpo = await resposta.json().catch(() => ({}));
    throw new Error(corpo.detail ?? `Erro ${resposta.status} ao buscar os dados.`);
  }
  return resposta.json();
}

export function buscarStatus() {
  return requisitar("status");
}

export function buscarConfig() {
  return requisitar("config");
}

export function buscarListaEstados() {
  return requisitar("estados/lista");
}

// filtros: { estado, inicio, fim }
export function buscarResumo(filtros) {
  return requisitar("resumo", filtros);
}

// filtros: { inicio, fim }
export function buscarEstados(filtros) {
  return requisitar("estados", filtros);
}

// filtros: { estado, inicio, fim, periodo: "semana" | "mes" }
export function buscarHistorico(filtros) {
  return requisitar("historico", filtros);
}

export function calcular(etanol, gasolina) {
  return requisitar("calcular", { etanol, gasolina });
}

// filtros: { estado, inicio, fim } (sem estado, a API compara SP)
export function buscarComparacao(filtros) {
  return requisitar("comparar", filtros);
}

// Endereço do arquivo CSV com os dados filtrados. Não usa fetch: o link leva o
// navegador direto para a API, que manda o arquivo para download.
// filtros: { estado, inicio, fim }
export function urlBaixarCsv(filtros) {
  return montarUrl("baixar", filtros);
}
