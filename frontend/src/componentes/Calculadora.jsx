import { useState } from "react";
import { calcular } from "../servicos/api";
import { formatarPercentual } from "../utils/formatar";

// Converte o texto digitado em número: "4,29" → 4.29 ("" ou texto inválido → NaN)
function paraNumero(texto) {
  const limpo = texto.trim().replace("R$", "").replace(",", ".");
  return limpo === "" ? NaN : Number(limpo);
}

// Calculadora: o usuário digita os preços do posto e a API diz qual compensa.
// props: limite (0.7, vindo de /api/config)
function Calculadora({ limite }) {
  const [precos, setPrecos] = useState({ etanol: "", gasolina: "" });
  const [resultado, setResultado] = useState(null);
  const [calculando, setCalculando] = useState(false);
  const [erro, setErro] = useState(null);

  function mudarPreco(combustivel) {
    return (evento) => {
      setPrecos({ ...precos, [combustivel]: evento.target.value });
      // O resultado antigo não vale mais para os novos preços
      setResultado(null);
      setErro(null);
    };
  }

  async function enviar(evento) {
    evento.preventDefault(); // impede o formulário de recarregar a página

    const etanol = paraNumero(precos.etanol);
    const gasolina = paraNumero(precos.gasolina);
    if (Number.isNaN(etanol) || Number.isNaN(gasolina)) {
      setErro("Digite os dois preços usando números (ex.: 4,29).");
      return;
    }

    // Zero ou negativo vão para a API, que valida e devolve a mensagem de erro
    setCalculando(true);
    setErro(null);
    try {
      setResultado(await calcular(etanol, gasolina));
    } catch (e) {
      setErro(e.message);
    } finally {
      setCalculando(false);
    }
  }

  return (
    <section className="card calculadora">
      <h2>Faça a conta com os preços do seu posto</h2>
      <p className="subtitulo">
        O etanol compensa quando custa até {formatarPercentual(limite)} do preço da gasolina.
      </p>

      <form className="calculadora-form" onSubmit={enviar} noValidate>
        <label className="campo">
          <span className="campo-rotulo">
            <span className="marcador marcador-etanol" aria-hidden="true" />
            Preço do etanol (R$/litro)
          </span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="ex.: 4,29"
            value={precos.etanol}
            onChange={mudarPreco("etanol")}
          />
        </label>

        <label className="campo">
          <span className="campo-rotulo">
            <span className="marcador marcador-gasolina" aria-hidden="true" />
            Preço da gasolina (R$/litro)
          </span>
          <input
            type="text"
            inputMode="decimal"
            placeholder="ex.: 6,19"
            value={precos.gasolina}
            onChange={mudarPreco("gasolina")}
          />
        </label>

        <button type="submit" className="botao-principal" disabled={calculando}>
          {calculando ? "Calculando..." : "Calcular"}
        </button>
      </form>

      {/* aria-live faz leitores de tela anunciarem o resultado */}
      <div aria-live="polite">
        {erro && <p className="aviso aviso-erro">{erro}</p>}

        {resultado && (
          <div className={`resultado destaque-${resultado.compensa}`}>
            <p className="resultado-titulo">
              <span className={`marcador marcador-${resultado.compensa}`} aria-hidden="true" />
              Compensa abastecer com
              <strong>{resultado.compensa === "etanol" ? "Etanol" : "Gasolina"}</strong>
            </p>
            <p className="resultado-detalhe">
              O etanol custa {formatarPercentual(resultado.relacao)} do preço da gasolina
              {resultado.etanol_compensa ? " (dentro" : " (acima"} do limite de{" "}
              {formatarPercentual(limite)}).
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default Calculadora;
