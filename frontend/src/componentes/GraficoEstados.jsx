import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRequisicao } from "../hooks/useRequisicao";
import { buscarEstados } from "../servicos/api";
import {
  COR_EIXO,
  COR_ETANOL,
  COR_GASOLINA,
  COR_GRADE,
  COR_LINHA_LIMITE,
  COR_TEXTO_SECUNDARIO,
} from "../estilo/cores";
import { formatarPercentual, formatarReal } from "../utils/formatar";
import TabelaDados from "./TabelaDados";

const ALTURA_POR_ESTADO = 24; // px por barra (27 estados ≈ 650px)

// Colunas da tabela "Ver dados"
const COLUNAS = [
  { chave: "estado", titulo: "Estado" },
  { chave: "preco_gasolina", titulo: "Gasolina", formatar: formatarReal, numero: true },
  { chave: "preco_etanol", titulo: "Etanol", formatar: formatarReal, numero: true },
  { chave: "relacao", titulo: "Relação", formatar: formatarPercentual, numero: true },
  {
    chave: "compensa",
    titulo: "Compensa",
    formatar: (valor) => (valor === "etanol" ? "Etanol" : "Gasolina"),
  },
];

// Caixinha que aparece ao passar o mouse em uma barra
function DicaEstado({ active, payload }) {
  if (!active || !payload?.length) return null;
  const estado = payload[0].payload;
  const combustivel = estado.compensa;

  return (
    <div className="dica">
      <p className="dica-titulo">{estado.estado}</p>
      <p>Relação: {formatarPercentual(estado.relacao)}</p>
      <p>Gasolina: {formatarReal(estado.preco_gasolina)}</p>
      <p>Etanol: {formatarReal(estado.preco_etanol)}</p>
      <p className="dica-destaque">
        <span className={`marcador marcador-${combustivel}`} aria-hidden="true" />
        {combustivel === "etanol" ? "Etanol compensa" : "Gasolina compensa"}
      </p>
    </div>
  );
}

// Gráfico de barras horizontais: relação etanol/gasolina por estado.
// props:
//   filtros: { inicio, fim }
//   estadoSelecionado: sigla do estado escolhido no filtro ("" = nenhum)
//   limite: 0.7, vindo de /api/config
function GraficoEstados({ filtros, estadoSelecionado, limite }) {
  const { dados: estados, carregando, erro } = useRequisicao(buscarEstados, filtros);

  if (carregando && !estados) {
    return (
      <section className="card">
        <p className="aviso">Carregando dados, isso pode levar alguns segundos...</p>
      </section>
    );
  }

  if (erro) {
    return (
      <section className="card">
        <p className="aviso aviso-erro">{erro}</p>
      </section>
    );
  }

  // Título com a conclusão (a API já manda os estados ordenados pela relação)
  const quantidade = estados.filter((e) => e.etanol_compensa).length;
  const titulo =
    quantidade === 0
      ? "Etanol não compensa em nenhum estado"
      : `Etanol compensa em ${quantidade} ${quantidade === 1 ? "estado" : "estados"}`;

  return (
    <section className={`card grafico${carregando ? " atualizando" : ""}`} aria-busy={carregando}>
      <h2>{titulo}</h2>
      <p className="subtitulo">
        Preço do etanol em relação ao da gasolina. Até {formatarPercentual(limite)}, o
        etanol compensa.
        {estadoSelecionado && ` Estado escolhido (${estadoSelecionado}) em destaque.`}
      </p>

      {/* Legenda própria: sempre visível, com texto (não só a cor) */}
      <ul className="legenda">
        <li>
          <span className="marcador marcador-etanol" aria-hidden="true" />
          Etanol compensa
        </li>
        <li>
          <span className="marcador marcador-gasolina" aria-hidden="true" />
          Gasolina compensa
        </li>
        <li>
          <span className="marcador-linha" aria-hidden="true" />
          Limite {formatarPercentual(limite)}
        </li>
      </ul>

      <ResponsiveContainer width="100%" height={estados.length * ALTURA_POR_ESTADO + 50}>
        <BarChart
          data={estados}
          layout="vertical"
          margin={{ top: 20, right: 16, bottom: 0, left: 0 }}
          barCategoryGap={4}
        >
          {/* Barras horizontais → só linhas de grade verticais */}
          <CartesianGrid horizontal={false} stroke={COR_GRADE} />
          <XAxis
            type="number"
            domain={[0, 1]}
            ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]}
            tickFormatter={formatarPercentual}
            stroke={COR_EIXO}
            tick={{ fill: COR_TEXTO_SECUNDARIO, fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="estado"
            width={36}
            interval={0}
            stroke={COR_EIXO}
            tick={{ fill: COR_TEXTO_SECUNDARIO, fontSize: 12 }}
          />
          <Tooltip content={<DicaEstado />} cursor={{ fill: "rgba(11, 11, 11, 0.05)" }} />
          <Bar dataKey="relacao" radius={[0, 4, 4, 0]} isAnimationActive={false}>
            {/* Cada barra pinta conforme o combustível que compensa.
                Com um estado escolhido no filtro, as outras barras ficam mais claras. */}
            {estados.map((estado) => (
              <Cell
                key={estado.estado}
                fill={estado.etanol_compensa ? COR_ETANOL : COR_GASOLINA}
                fillOpacity={estadoSelecionado && estado.estado !== estadoSelecionado ? 0.3 : 1}
              />
            ))}
          </Bar>
          <ReferenceLine
            x={limite}
            stroke={COR_LINHA_LIMITE}
            strokeDasharray="4 4"
            label={{
              value: `Limite ${formatarPercentual(limite)}`,
              position: "top",
              fill: COR_TEXTO_SECUNDARIO,
              fontSize: 12,
            }}
          />
        </BarChart>
      </ResponsiveContainer>

      <TabelaDados colunas={COLUNAS} linhas={estados} />
    </section>
  );
}

export default GraficoEstados;
