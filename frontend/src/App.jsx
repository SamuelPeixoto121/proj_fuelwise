import { useMemo, useState } from "react";
import Calculadora from "./componentes/Calculadora";
import ComparacaoEstado from "./componentes/ComparacaoEstado";
import Filtros from "./componentes/Filtros";
import GraficoEstados from "./componentes/GraficoEstados";
import GraficoHistorico from "./componentes/GraficoHistorico";
import Indicadores from "./componentes/Indicadores";
import MapaEstados from "./componentes/MapaEstados";
import { useRequisicao } from "./hooks/useRequisicao";
import { buscarConfig, buscarListaEstados } from "./servicos/api";

function App() {
  // Filtros escolhidos pelo usuário (vazios = Brasil todo, período completo)
  const [filtros, setFiltros] = useState({ estado: "", inicio: "", fim: "" });

  // Busca o limite (0.7) e a lista de estados uma vez ao abrir a página
  const { dados: config, carregando, erro } = useRequisicao(buscarConfig);
  const { dados: listaEstados } = useRequisicao(buscarListaEstados);

  // O gráfico por estado só usa o período. useMemo mantém o mesmo objeto
  // quando só o estado muda, para esse gráfico não buscar os dados de novo.
  const filtrosPeriodo = useMemo(
    () => ({ inicio: filtros.inicio, fim: filtros.fim }),
    [filtros.inicio, filtros.fim]
  );

  // Nome que aparece nos títulos: "Brasil" ou o nome do estado
  const estadoEscolhido = listaEstados?.find((e) => e.sigla === filtros.estado);
  const local = filtros.estado ? (estadoEscolhido?.nome ?? filtros.estado) : "Brasil";

  return (
    <main className="container">
      <header className="cabecalho">
        <h1>⛽ FuelWise</h1>
        <p>Etanol ou gasolina? Preços de combustíveis no Brasil com dados da ANP.</p>
      </header>

      {carregando && (
        <section className="card">
          <p className="aviso">Carregando dados, isso pode levar alguns segundos...</p>
        </section>
      )}

      {erro && (
        <section className="card">
          <p className="aviso aviso-erro">{erro}</p>
        </section>
      )}

      {config && (
        <div className="conteudo">
          <Filtros
            filtros={filtros}
            aoMudar={setFiltros}
            estados={listaEstados ?? []}
            periodo={config.periodo_disponivel}
          />
          <Indicadores filtros={filtros} local={local} limite={config.limite_etanol} />
          <ComparacaoEstado filtros={filtros} limite={config.limite_etanol} />
          <Calculadora limite={config.limite_etanol} />
          <GraficoHistorico filtros={filtros} local={local} />
          <GraficoEstados
            filtros={filtrosPeriodo}
            estadoSelecionado={filtros.estado}
            limite={config.limite_etanol}
          />
          <MapaEstados
            filtros={filtrosPeriodo}
            estadoSelecionado={filtros.estado}
            limite={config.limite_etanol}
          />
        </div>
      )}
    </main>
  );
}

export default App;
