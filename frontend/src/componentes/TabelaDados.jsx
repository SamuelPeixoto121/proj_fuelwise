import { useState } from "react";

// Botão "Ver dados" que mostra/esconde uma tabela com os valores de um gráfico.
// props:
//   colunas: [{ chave: "estado", titulo: "Estado", formatar: (valor) => texto, numero: true }]
//   linhas: lista de objetos (os mesmos dados do gráfico)
function TabelaDados({ colunas, linhas }) {
  const [aberta, setAberta] = useState(false);

  return (
    <div className="tabela-dados">
      <button
        type="button"
        className="botao-secundario"
        onClick={() => setAberta(!aberta)}
        aria-expanded={aberta}
      >
        {aberta ? "Esconder dados" : "Ver dados"}
      </button>

      {aberta && (
        // A div permite rolar a tabela para o lado no celular
        <div className="tabela-rolagem">
          <table>
            <thead>
              <tr>
                {colunas.map((coluna) => (
                  <th key={coluna.chave} className={coluna.numero ? "numero" : undefined}>
                    {coluna.titulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha, indice) => (
                <tr key={indice}>
                  {colunas.map((coluna) => (
                    <td key={coluna.chave} className={coluna.numero ? "numero" : undefined}>
                      {coluna.formatar ? coluna.formatar(linha[coluna.chave]) : linha[coluna.chave]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default TabelaDados;
