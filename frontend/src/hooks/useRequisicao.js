import { useEffect, useState } from "react";

// Marca "ainda não recebi nenhuma resposta"
const NENHUMA = Symbol("nenhuma");

// Chama uma função de servicos/api.js e controla carregando / erro / dados.
// Uso: const { dados, carregando, erro } = useRequisicao(buscarResumo, filtros);
//
// Busca de novo sempre que "parametros" mudar. Por isso, quem chama deve
// passar um objeto estável (guardado em useState ou definido fora do componente).
export function useRequisicao(buscar, parametros) {
  // Guarda a resposta junto com os parâmetros que a geraram
  const [resposta, setResposta] = useState({ parametros: NENHUMA, dados: null, erro: null });

  useEffect(() => {
    // "ativo" evita mostrar uma resposta antiga se os parâmetros mudarem
    // antes da requisição anterior terminar
    let ativo = true;

    buscar(parametros)
      .then((dados) => ativo && setResposta({ parametros, dados, erro: null }))
      .catch((e) => ativo && setResposta({ parametros, dados: null, erro: e.message }));

    return () => {
      ativo = false;
    };
  }, [buscar, parametros]);

  // Carregando = a última resposta ainda não é dos parâmetros atuais
  const carregando = resposta.parametros !== parametros;
  return { dados: resposta.dados, erro: resposta.erro, carregando };
}
