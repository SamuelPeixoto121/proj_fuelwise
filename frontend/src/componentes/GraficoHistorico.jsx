import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRequisicao } from "../hooks/useRequisicao";
import { buscarHistorico } from "../servicos/api";
import {
  COR_EIXO,
  COR_ETANOL,
  COR_GASOLINA,
  COR_GRADE,
  COR_TEXTO_SECUNDARIO,
} from "../estilo/cores";
import { formatarData, formatarMes, formatarMesAno, formatarReal } from "../utils/formatar";
import TabelaDados from "./TabelaDados";

// Opções do agrupamento (o valor é o que a API espera em ?periodo=)
const PERIODOS = [
  { valor: "semana", nome: "Por semana" },
  { valor: "mes", nome: "Por mês" },
];

// Texto da data conforme o agrupamento: "Semana de 04/11/2024" ou "nov/2024"
function nomeDoPeriodo(data, periodo) {
  return periodo === "semana" ? `Semana de ${formatarData(data)}` : formatarMesAno(data);
}

// Caixinha que aparece ao passar o mouse (mostra os dois combustíveis da mesma data)
function DicaHistorico({ active, payload, periodo }) {
  if (!active || !payload?.length) return null;
  const ponto = payload[0].payload;

  return (
    <div className="dica">
      <p className="dica-titulo">{nomeDoPeriodo(ponto.data, periodo)}</p>
      <p className="dica-linha">
        <span className="marcador marcador-gasolina" aria-hidden="true" />
        Gasolina: {formatarReal(ponto.gasolina)}
      </p>
      <p className="dica-linha">
        <span className="marcador marcador-etanol" aria-hidden="true" />
        Etanol: {formatarReal(ponto.etanol)}
      </p>
    </div>
  );
}

// Nome do combustível escrito no fim da linha (só no último ponto)
function rotuloNoFim(nome, total) {
  return function RotuloFinal({ x, y, index }) {
    if (index !== total - 1) return null;
    return (
      <text x={x + 8} y={y} dy={4} fill={COR_TEXTO_SECUNDARIO} fontSize={12}>
        {nome}
      </text>
    );
  };
}

// Gráfico de linhas: evolução do preço médio de cada combustível.
// props: filtros ({ estado, inicio, fim }) e local ("Brasil" ou o nome do estado)
function GraficoHistorico({ filtros, local }) {
  const [periodo, setPeriodo] = useState("semana");

  // useMemo mantém o mesmo objeto enquanto filtros e período não mudam
  // (senão o hook buscaria os dados de novo a cada renderização)
  const parametros = useMemo(() => ({ ...filtros, periodo }), [filtros, periodo]);
  const { dados: historico, carregando, erro } = useRequisicao(buscarHistorico, parametros);

  const colunas = [
    { chave: "data", titulo: periodo === "semana" ? "Semana de" : "Mês", formatar: (d) => (periodo === "semana" ? formatarData(d) : formatarMesAno(d)) },
    { chave: "gasolina", titulo: "Gasolina", formatar: formatarReal, numero: true },
    { chave: "etanol", titulo: "Etanol", formatar: formatarReal, numero: true },
  ];

  return (
    <section className="card grafico">
      <div className="grafico-cabecalho">
        <div>
          <h2>Evolução dos preços · {local}</h2>
          <p className="subtitulo">Preço médio do litro {periodo === "semana" ? "por semana" : "por mês"}.</p>
        </div>

        {/* Botões para escolher o agrupamento */}
        <div className="alternador" role="group" aria-label="Agrupar por">
          {PERIODOS.map((opcao) => (
            <button
              key={opcao.valor}
              type="button"
              aria-pressed={periodo === opcao.valor}
              onClick={() => setPeriodo(opcao.valor)}
            >
              {opcao.nome}
            </button>
          ))}
        </div>
      </div>

      {/* Carregando só na primeira vez; depois os dados antigos ficam esmaecidos */}
      {carregando && !historico && (
        <p className="aviso">Carregando dados, isso pode levar alguns segundos...</p>
      )}
      {erro && !carregando && <p className="aviso aviso-erro">{erro}</p>}

      {historico && (
        <div className={carregando ? "atualizando" : undefined} aria-busy={carregando}>
          {/* Legenda própria: sempre visível, com texto (não só a cor) */}
          <ul className="legenda">
            <li>
              <span className="marcador marcador-gasolina" aria-hidden="true" />
              Gasolina
            </li>
            <li>
              <span className="marcador marcador-etanol" aria-hidden="true" />
              Etanol
            </li>
          </ul>

          <ResponsiveContainer width="100%" height={320}>
            <LineChart data={historico} margin={{ top: 8, right: 64, bottom: 0, left: 8 }}>
              {/* Gráfico de linha → só linhas de grade horizontais */}
              <CartesianGrid vertical={false} stroke={COR_GRADE} />
              <XAxis
                dataKey="data"
                tickFormatter={formatarMes}
                minTickGap={24}
                stroke={COR_EIXO}
                tick={{ fill: COR_TEXTO_SECUNDARIO, fontSize: 12 }}
              />
              {/* Um único eixo Y em R$ para os dois combustíveis */}
              <YAxis
                domain={[(minimo) => Math.floor(minimo), (maximo) => Math.ceil(maximo)]}
                tickCount={4}
                tickFormatter={formatarReal}
                width={64}
                stroke={COR_EIXO}
                tick={{ fill: COR_TEXTO_SECUNDARIO, fontSize: 12 }}
              />
              <Tooltip
                content={<DicaHistorico periodo={periodo} />}
                cursor={{ stroke: COR_EIXO }}
              />
              <Line
                type="monotone"
                dataKey="gasolina"
                name="Gasolina"
                stroke={COR_GASOLINA}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                connectNulls
                isAnimationActive={false}
                label={rotuloNoFim("Gasolina", historico.length)}
              />
              <Line
                type="monotone"
                dataKey="etanol"
                name="Etanol"
                stroke={COR_ETANOL}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
                connectNulls
                isAnimationActive={false}
                label={rotuloNoFim("Etanol", historico.length)}
              />
            </LineChart>
          </ResponsiveContainer>

          <TabelaDados colunas={colunas} linhas={historico} />
        </div>
      )}
    </section>
  );
}

export default GraficoHistorico;
