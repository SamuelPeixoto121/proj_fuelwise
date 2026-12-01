import GraficoEstados from "./componentes/GraficoEstados";
import GraficoHistorico from "./componentes/GraficoHistorico";
import Indicadores from "./componentes/Indicadores";
import { useRequisicao } from "./hooks/useRequisicao";
import { buscarConfig } from "./servicos/api";

// Filtros vazios = Brasil todo, período completo (a Etapa 7 deixa o usuário escolher).
// Fica fora do componente para não ser recriado a cada renderização
// (senão os componentes achariam que os filtros mudaram e buscariam tudo de novo).
const FILTROS_INICIAIS = {};

function App() {
  // Busca o limite (0.7) uma vez ao abrir a página
  const { dados: config, carregando, erro } = useRequisicao(buscarConfig);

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
          <Indicadores filtros={FILTROS_INICIAIS} limite={config.limite_etanol} />
          <GraficoHistorico filtros={FILTROS_INICIAIS} />
          <GraficoEstados filtros={FILTROS_INICIAIS} limite={config.limite_etanol} />
        </div>
      )}
    </main>
  );
}

export default App;
