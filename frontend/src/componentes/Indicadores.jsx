import { useRequisicao } from "../hooks/useRequisicao";
import { buscarResumo } from "../servicos/api";
import { formatarData, formatarPercentual, formatarReal } from "../utils/formatar";

// Cards do topo: preços médios, relação etanol/gasolina e qual compensa.
// props:
//   filtros: { estado, inicio, fim } (usados a partir da Etapa 7)
//   limite: limite da regra (0.7), vindo de /api/config
function Indicadores({ filtros, limite }) {
  const { dados: resumo, carregando, erro } = useRequisicao(buscarResumo, filtros);

  if (carregando) {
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

  const combustivel = resumo.compensa; // "etanol" ou "gasolina"
  const local = filtros.estado ? filtros.estado : "Brasil";

  return (
    <section>
      <p className="subtitulo">
        {local} · {formatarData(resumo.inicio)} a {formatarData(resumo.fim)}
      </p>

      <div className="indicadores">
        <article className="card indicador">
          <p className="indicador-rotulo">
            <span className="marcador marcador-gasolina" aria-hidden="true" />
            Preço médio da gasolina
          </p>
          <p className="indicador-valor">{formatarReal(resumo.preco_gasolina)}</p>
          <p className="indicador-detalhe">por litro</p>
        </article>

        <article className="card indicador">
          <p className="indicador-rotulo">
            <span className="marcador marcador-etanol" aria-hidden="true" />
            Preço médio do etanol
          </p>
          <p className="indicador-valor">{formatarReal(resumo.preco_etanol)}</p>
          <p className="indicador-detalhe">por litro</p>
        </article>

        <article className="card indicador">
          <p className="indicador-rotulo">Relação etanol / gasolina</p>
          <p className="indicador-valor">{formatarPercentual(resumo.relacao)}</p>
          <p className="indicador-detalhe">Limite: {formatarPercentual(limite)}</p>
        </article>

        <article className={`card indicador indicador-destaque destaque-${combustivel}`}>
          <p className="indicador-rotulo">
            <span className={`marcador marcador-${combustivel}`} aria-hidden="true" />
            Compensa abastecer com
          </p>
          <p className="indicador-valor">
            {combustivel === "etanol" ? "Etanol" : "Gasolina"}
          </p>
          <p className="indicador-detalhe">
            {resumo.etanol_compensa
              ? `Etanol custa até ${formatarPercentual(limite)} da gasolina`
              : `Etanol custa mais de ${formatarPercentual(limite)} da gasolina`}
          </p>
        </article>
      </div>
    </section>
  );
}

export default Indicadores;
