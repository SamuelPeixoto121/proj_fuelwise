import { useEffect, useState } from "react";
import { urlBaixarCsv } from "../servicos/api";
import { formatarData } from "../utils/formatar";

const FILTROS_VAZIOS = { estado: "", inicio: "", fim: "" };

// Espera o usuário parar de digitar a data antes de buscar os dados
const ESPERA_MS = 400;

// Barra de filtros: estado e período.
// props:
//   filtros: { estado, inicio, fim } aplicados agora
//   aoMudar: função chamada com os novos filtros
//   estados: [{ sigla, nome }] vindos de /api/estados/lista
//   periodo: { inicio, fim } com as datas disponíveis nos dados
function Filtros({ filtros, aoMudar, estados, periodo }) {
  // "rascunho" é o que está nos campos; só vira filtro quando as datas são válidas
  const [rascunho, setRascunho] = useState(filtros);

  // Datas no formato AAAA-MM-DD podem ser comparadas como texto
  const foraDoPeriodo = [rascunho.inicio, rascunho.fim].some(
    (data) => data && (data < periodo.inicio || data > periodo.fim)
  );
  const ordemInvertida = rascunho.inicio && rascunho.fim && rascunho.inicio > rascunho.fim;
  const datasValidas = !foraDoPeriodo && !ordemInvertida;

  // Aplica as datas do rascunho depois de uma pausa (se forem válidas)
  useEffect(() => {
    const mudou = rascunho.inicio !== filtros.inicio || rascunho.fim !== filtros.fim;
    if (!datasValidas || !mudou) return;

    const temporizador = setTimeout(() => aoMudar({ ...filtros, ...rascunho }), ESPERA_MS);
    return () => clearTimeout(temporizador);
  }, [rascunho, filtros, datasValidas, aoMudar]);

  // O estado é um <select>: aplica na hora, sem esperar
  function mudarEstado(evento) {
    const estado = evento.target.value;
    setRascunho({ ...rascunho, estado });
    aoMudar({ ...filtros, estado });
  }

  function mudarData(campo) {
    return (evento) => setRascunho({ ...rascunho, [campo]: evento.target.value });
  }

  function limpar() {
    setRascunho(FILTROS_VAZIOS);
    aoMudar(FILTROS_VAZIOS);
  }

  const temFiltro = rascunho.estado || rascunho.inicio || rascunho.fim;

  return (
    <section className="card filtros" aria-label="Filtros">
      <label className="campo">
        <span>Estado</span>
        <select value={rascunho.estado} onChange={mudarEstado}>
          <option value="">Brasil (todos os estados)</option>
          {estados.map((estado) => (
            <option key={estado.sigla} value={estado.sigla}>
              {estado.nome} ({estado.sigla})
            </option>
          ))}
        </select>
      </label>

      <label className="campo">
        <span>De</span>
        <input
          type="date"
          value={rascunho.inicio}
          min={periodo.inicio}
          max={rascunho.fim || periodo.fim}
          onChange={mudarData("inicio")}
        />
      </label>

      <label className="campo">
        <span>Até</span>
        <input
          type="date"
          value={rascunho.fim}
          min={rascunho.inicio || periodo.inicio}
          max={periodo.fim}
          onChange={mudarData("fim")}
        />
      </label>

      <button type="button" className="botao-secundario" onClick={limpar} disabled={!temFiltro}>
        Limpar filtros
      </button>

      {/* Link (não botão): o navegador baixa o arquivo que a API devolve */}
      <a className="botao-secundario" href={urlBaixarCsv(filtros)} download>
        Baixar dados (CSV)
      </a>

      {/* Avisos de datas inválidas (aparecem embaixo dos campos) */}
      {foraDoPeriodo && (
        <p className="filtros-aviso" role="alert">
          Escolha datas entre {formatarData(periodo.inicio)} e {formatarData(periodo.fim)}.
        </p>
      )}
      {ordemInvertida && (
        <p className="filtros-aviso" role="alert">
          A data inicial deve ser anterior à data final.
        </p>
      )}
    </section>
  );
}

export default Filtros;
