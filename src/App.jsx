
import { useEffect, useState } from "react";

import Login from "./Login";
import Cadastro from "./Cadastro";
import Plantapet from "./Plantapet";

import {
  obterToken,
  removerToken,
  buscarUsuarioLogado,
  fazerLogout
} from "./services/api";

function App() {
  const [usuario, setUsuario] = useState(null);
  const [tela, setTela] = useState("login");
  const [verificandoSessao, setVerificandoSessao] = useState(true);

  // ========================================
  // VERIFICAR SESSÃO NO SERVIDOR LOCAL
  // ========================================

  useEffect(() => {
    async function verificarSessao() {
      const token = obterToken();

      if (!token) {
        setVerificandoSessao(false);
        return;
      }

      try {
        const resposta = await buscarUsuarioLogado();

        if (resposta.usuario) {
          setUsuario(resposta.usuario);
        } else {
          removerToken();
        }
      } catch (erro) {
        console.error("Não foi possível recuperar a sessão:", erro);

        removerToken();
        setUsuario(null);
      } finally {
        setVerificandoSessao(false);
      }
    }

    verificarSessao();
  }, []);

  // ========================================
  // ENTRAR NO SISTEMA
  // ========================================

  function entrarNoSistema(usuarioLogado) {
    setUsuario(usuarioLogado);
  }

  // ========================================
  // SAIR DO SISTEMA
  // ========================================

  async function sairDoSistema() {
    try {
      await fazerLogout();
    } catch (erro) {
      console.error("Erro ao encerrar sessão:", erro);
    } finally {
      removerToken();
      setUsuario(null);
      setTela("login");
    }
  }

  // ========================================
  // TELA DE CARREGAMENTO
  // ========================================

  if (verificandoSessao) {
    return (
      <div
        role="status"
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          color: "#2e7d32",
          fontWeight: "bold"
        }}
      >
        Verificando sessão...
      </div>
    );
  }

  // ========================================
  // USUÁRIO AUTENTICADO
  // ========================================

  if (usuario) {
    return (
      <Plantapet
        usuario={usuario}
        aoSair={sairDoSistema}
      />
    );
  }

  // ========================================
  // TELA DE CADASTRO
  // ========================================

  if (tela === "cadastro") {
    return (
      <Cadastro
        aoVoltarLogin={() => setTela("login")}
      />
    );
  }

  // ========================================
  // TELA DE LOGIN
  // ========================================

  return (
    <Login
      aoEntrar={entrarNoSistema}
      aoCriarConta={() => setTela("cadastro")}
    />
  );
}

export default App;
