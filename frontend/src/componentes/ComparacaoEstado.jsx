import { useMemo } from "react";
import { useRequisicao } from "../hooks/useRequisicao";
import { buscarComparacao } from "../servicos/api";
import { formatarPercentual, formatarReal } from "../utils/formatar";

// Estado usado quando nenhum estado está escolhido no filtro
const ESTADO_PADRAO = "SP";

// Diferença de preço em texto: -0.4 → "R$ 0,40 mais barato"
function textoPreco(diferenca, feminino) {
  if (diferenca === 0) return "Igual";
  const valor = formatarReal(Math.abs(diferenca));
  const sufixo = feminino ? "a" : "o";
  return `${valor} mais ${diferenca < 0 ? `barat${sufixo}` : `car${sufixo}`}`;
}

// Diferença da relação em pontos percentuais: -0.0459 → "4,6 pontos abaixo"
function textoRelacao(diferenca) {
  if (diferenca === 0) return "Igual";
  const pontos = (Math.abs(diferenca) * 100).toLocaleString("pt-BR", {
    maximumFractionDigits: 1,
  });
  return `${pontos} ${pontos === "1" ? "ponto" : "pontos"} ${diferenca < 0 ? "abaixo" : "acima"}`;
}

const nomeCombustivel = (combustivel) => (combustivel === "etanol" ? "Etanol" : "Gasolina");

// Destaque: um estado (SP por padrão, ou o escolhido no filtro) comparado com a média do Brasil.
// props:
//   filtros: { estado, inicio, fim }
//   limite: 0.7, vindo de /api/config
function ComparacaoEstado({ filtros, limite }) {
  const parametros = useMemo(
    () => ({ estado: filtros.estado || ESTADO_PADRAO, inicio: filtros.inicio, fim: filtros.fim }),
    [filtros.estado, filtros.inicio, filtros.fim],
  );
  const { dados: comparacao, carregando, erro } = useRequisicao(buscarComparacao, parametros);

  if (carregando && !comparacao) {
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

  const { nome, local, brasil, diferenca } = comparacao;

  // Título com a conclusão: relação menor = etanol mais vantajoso que na média.
  // "Nome × Brasil" evita a preposição, que muda por estado (em SP, no RJ, na BA).
  const conclusao =
    diferenca.relacao === 0
      ? "etanol compensa tanto quanto na média"
      : `etanol compensa ${diferenca.relacao < 0 ? "mais" : "menos"} que na média`;
  const titulo = `${nome} × Brasil: ${conclusao}`;

  return (
    <section className={`card comparacao${carregando ? " atualizando" : ""}`} aria-busy={carregando}>
      <h2>{titulo}</h2>
      <p className="subtitulo">
        Preços médios do estado comparados com a média nacional, no mesmo período.
        {!filtros.estado && " Escolha outro estado no filtro para comparar."}
      </p>

      <div className="tabela-rolagem">
        <table>
          <thead>
            <tr>
              <th scope="col"></th>
              <th scope="col" className="numero">{nome}</th>
              <th scope="col" className="numero">Brasil</th>
              <th scope="col">Diferença</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">
                <span className="comparacao-rotulo">
                  <span className="marcador marcador-gasolina" aria-hidden="true" />
                  Gasolina
                </span>
              </th>
              <td className="numero">{formatarReal(local.preco_gasolina)}</td>
              <td className="numero">{formatarReal(brasil.preco_gasolina)}</td>
              <td>{textoPreco(diferenca.preco_gasolina, true)}</td>
            </tr>
            <tr>
              <th scope="row">
                <span className="comparacao-rotulo">
                  <span className="marcador marcador-etanol" aria-hidden="true" />
                  Etanol
                </span>
              </th>
              <td className="numero">{formatarReal(local.preco_etanol)}</td>
              <td className="numero">{formatarReal(brasil.preco_etanol)}</td>
              <td>{textoPreco(diferenca.preco_etanol, false)}</td>
            </tr>
            <tr>
              <th scope="row">Relação</th>
              <td className="numero">{formatarPercentual(local.relacao)}</td>
              <td className="numero">{formatarPercentual(brasil.relacao)}</td>
              <td>{textoRelacao(diferenca.relacao)}</td>
            </tr>
            <tr>
              <th scope="row">Compensa</th>
              <td className="numero">
                <span className="comparacao-rotulo">
                  <span className={`marcador marcador-${local.compensa}`} aria-hidden="true" />
                  {nomeCombustivel(local.compensa)}
                </span>
              </td>
              <td className="numero">
                <span className="comparacao-rotulo">
                  <span className={`marcador marcador-${brasil.compensa}`} aria-hidden="true" />
                  {nomeCombustivel(brasil.compensa)}
                </span>
              </td>
              <td>Limite: {formatarPercentual(limite)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default ComparacaoEstado;
