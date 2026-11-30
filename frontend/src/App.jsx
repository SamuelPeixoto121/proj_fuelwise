import { useEffect, useState } from "react";
import { buscarStatus } from "./servicos/api";

function App() {
  const [status, setStatus] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  // Teste da Etapa 4: busca /api/status ao abrir a página
  useEffect(() => {
    buscarStatus()
      .then(setStatus)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  return (
    <main className="container">
      <header className="cabecalho">
        <h1>⛽ FuelWise</h1>
        <p>Etanol ou gasolina? Preços de combustíveis no Brasil com dados da ANP.</p>
      </header>

      <section className="card">
        {carregando && (
          <p className="aviso">Carregando dados, isso pode levar alguns segundos...</p>
        )}
        {erro && <p className="aviso aviso-erro">{erro}</p>}
        {status && <p>Status da API: {status.mensagem}</p>}
      </section>
    </main>
  );
}

export default App;
