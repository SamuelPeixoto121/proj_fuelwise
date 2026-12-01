import { useState } from "react";
import { geoMercator, geoPath } from "d3-geo";
import { useRequisicao } from "../hooks/useRequisicao";
import { buscarEstados } from "../servicos/api";
import { COR_ETANOL, COR_MAPA_ACIMA, COR_MAPA_CENTRO, COR_TEXTO } from "../estilo/cores";
import { formatarPercentual, formatarReal } from "../utils/formatar";
import mapaBrasil from "../dados/estados-brasil.json";
import TabelaDados from "./TabelaDados";

// Tamanho do desenho (o SVG estica para a largura do card)
const LARGURA = 600;
const ALTURA = 560;

// Projeção do mapa: transforma latitude/longitude em x/y na tela
// (calculada uma vez só, porque o mapa não muda)
const projecao = geoMercator().fitSize([LARGURA, ALTURA], mapaBrasil);
const desenharEstado = geoPath(projecao);
const CONTORNOS = mapaBrasil.features.map((estado) => ({
  sigla: estado.properties.sigla,
  caminho: desenharEstado(estado),
}));

// A escala vai de 10 pontos abaixo do limite (azul forte) a 10 pontos acima (vermelho forte)
const AMPLITUDE = 0.1;

// Mistura duas cores "#rrggbb" (t = 0 → cor1, t = 1 → cor2)
function misturar(cor1, cor2, t) {
  const canal = (cor, i) => parseInt(cor.slice(1 + i * 2, 3 + i * 2), 16);
  const partes = [0, 1, 2].map((i) =>
    Math.round(canal(cor1, i) + (canal(cor2, i) - canal(cor1, i)) * t)
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${partes.join("")}`;
}

// Escala divergente: cinza no limite, azul abaixo (etanol compensa), vermelho acima
function corDaRelacao(relacao, limite) {
  const distancia = Math.max(-1, Math.min(1, (relacao - limite) / AMPLITUDE));
  return distancia <= 0
    ? misturar(COR_MAPA_CENTRO, COR_ETANOL, -distancia)
    : misturar(COR_MAPA_CENTRO, COR_MAPA_ACIMA, distancia);
}

// Colunas da tabela "Ver dados"
const COLUNAS = [
  { chave: "estado", titulo: "Estado" },
  { chave: "relacao", titulo: "Relação", formatar: formatarPercentual, numero: true },
  {
    chave: "compensa",
    titulo: "Compensa",
    formatar: (valor) => (valor === "etanol" ? "Etanol" : "Gasolina"),
  },
];

// Mapa do Brasil com cada estado colorido pela relação etanol/gasolina.
// props:
//   filtros: { inicio, fim }
//   estadoSelecionado: sigla do estado escolhido no filtro ("" = nenhum)
//   limite: 0.7, vindo de /api/config
function MapaEstados({ filtros, estadoSelecionado, limite }) {
  const { dados: estados, carregando, erro } = useRequisicao(buscarEstados, filtros);
  // Estado sob o mouse e posição da caixinha de detalhes
  const [dica, setDica] = useState(null);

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

  // Dados de cada estado pela sigla: { SP: {...}, RJ: {...} }
  const porSigla = Object.fromEntries(estados.map((e) => [e.estado, e]));
  const estadoDaDica = dica && porSigla[dica.sigla];

  // Guarda a posição do mouse relativa ao mapa, para a caixinha acompanhar
  function mostrarDica(sigla) {
    return (evento) => {
      const area = evento.currentTarget.closest(".mapa-area").getBoundingClientRect();
      setDica({ sigla, x: evento.clientX - area.left, y: evento.clientY - area.top, largura: area.width });
    };
  }

  // O estado escolhido no filtro é desenhado por último, para a borda ficar por cima
  const contornos = [...CONTORNOS].sort(
    (a, b) => (a.sigla === estadoSelecionado) - (b.sigla === estadoSelecionado),
  );

  return (
    <section className={`card grafico${carregando ? " atualizando" : ""}`} aria-busy={carregando}>
      <h2>Mapa: onde o etanol compensa</h2>
      <p className="subtitulo">
        Quanto mais azul, mais barato o etanol em relação à gasolina. Cinza é perto do
        limite de {formatarPercentual(limite)}.
        {estadoSelecionado && ` Estado escolhido (${estadoSelecionado}) com borda escura.`}
      </p>

      {/* Legenda da escala: o centro cinza é o limite */}
      <div className="mapa-legenda" aria-hidden="true">
        <div
          className="mapa-legenda-barra"
          style={{
            background: `linear-gradient(to right, ${COR_ETANOL}, ${COR_MAPA_CENTRO}, ${COR_MAPA_ACIMA})`,
          }}
        />
        <div className="mapa-legenda-valores">
          <span>{formatarPercentual(limite - AMPLITUDE)} ou menos</span>
          <span>{formatarPercentual(limite)}</span>
          <span>{formatarPercentual(limite + AMPLITUDE)} ou mais</span>
        </div>
        <div className="mapa-legenda-valores">
          <span>← Etanol compensa</span>
          <span>Gasolina compensa →</span>
        </div>
      </div>

      <div className="mapa-area">
        <svg
          viewBox={`0 0 ${LARGURA} ${ALTURA}`}
          className="mapa"
          role="img"
          aria-label="Mapa do Brasil colorido pela relação entre o preço do etanol e o da gasolina. Os valores estão na tabela Ver dados."
        >
          {contornos.map(({ sigla, caminho }) => {
            const estado = porSigla[sigla];
            const escolhido = sigla === estadoSelecionado;
            return (
              <path
                key={sigla}
                d={caminho}
                fill={estado ? corDaRelacao(estado.relacao, limite) : "#eeeeee"}
                // Borda branca separa os estados; o escolhido ganha borda escura
                stroke={escolhido ? COR_TEXTO : "#ffffff"}
                strokeWidth={escolhido ? 2.5 : 1}
                className={dica?.sigla === sigla ? "mapa-estado ativo" : "mapa-estado"}
                onPointerMove={mostrarDica(sigla)}
                onPointerLeave={() => setDica(null)}
              />
            );
          })}
        </svg>

        {estadoDaDica && (
          <div
            className="dica mapa-dica"
            style={{
              top: dica.y + 16,
              // Perto da borda direita, a caixinha abre para a esquerda
              left: dica.x > dica.largura - 180 ? dica.x - 176 : dica.x + 16,
            }}
          >
            <p className="dica-titulo">{estadoDaDica.estado}</p>
            <p>Relação: {formatarPercentual(estadoDaDica.relacao)}</p>
            <p>Gasolina: {formatarReal(estadoDaDica.preco_gasolina)}</p>
            <p>Etanol: {formatarReal(estadoDaDica.preco_etanol)}</p>
            <p className="dica-destaque">
              <span className={`marcador marcador-${estadoDaDica.compensa}`} aria-hidden="true" />
              {estadoDaDica.compensa === "etanol" ? "Etanol compensa" : "Gasolina compensa"}
            </p>
          </div>
        )}
      </div>

      <TabelaDados colunas={COLUNAS} linhas={estados} />
    </section>
  );
}

export default MapaEstados;
