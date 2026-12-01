// Formatação no padrão brasileiro. A API manda números puros (5.89, 0.68)
// e o front-end transforma em texto ("R$ 5,89", "68%").

const formatoReal = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

// Até 1 casa decimal: 0.68 → "68%", mas 0.703 → "70,3%"
// (sem a casa decimal, 70,3% apareceria como "70%" e confundiria com o limite)
const formatoPercentual = new Intl.NumberFormat("pt-BR", {
  style: "percent",
  maximumFractionDigits: 1,
});

// 5.89 → "R$ 5,89"
export function formatarReal(valor) {
  if (valor == null) return "—";
  return formatoReal.format(valor);
}

// 0.68 → "68%"
export function formatarPercentual(valor) {
  if (valor == null) return "—";
  return formatoPercentual.format(valor);
}

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

// "2024-11-01" → "nov/24" (curto, para o eixo dos gráficos)
export function formatarMes(texto) {
  if (!texto) return "—";
  const [ano, mes] = texto.split("-");
  return `${MESES[Number(mes) - 1]}/${ano.slice(2)}`;
}

// "2024-11-01" → "nov/2024"
export function formatarMesAno(texto) {
  if (!texto) return "—";
  const [ano, mes] = texto.split("-");
  return `${MESES[Number(mes) - 1]}/${ano}`;
}

// "2026-10-30" → "30/10/2026"
// (separa o texto em vez de usar new Date(), que pode voltar um dia por causa do fuso horário)
export function formatarData(texto) {
  if (!texto) return "—";
  const [ano, mes, dia] = texto.split("-");
  return `${dia}/${mes}/${ano}`;
}
