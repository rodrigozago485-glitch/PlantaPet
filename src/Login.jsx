
import { useState } from "react";
import { fazerLogin } from "./services/api";
import "./Login.css";

function Login({ aoEntrar, aoCriarConta }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  async function entrar(event) {
    event.preventDefault();

    setErro("");

    if (!email.trim() || !senha) {
      setErro("Preencha o e-mail e a senha.");
      return;
    }

    try {
      setCarregando(true);

      const resposta = await fazerLogin(
        email.trim().toLowerCase(),
        senha
      );

      if (!resposta.usuario) {
        setErro("Não foi possível identificar o usuário.");
        return;
      }

      aoEntrar(resposta.usuario);

    } catch (erro) {
      console.error("Erro ao realizar login:", erro);

      setErro(
        erro.message || "Não foi possível conectar ao servidor local."
      );

    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-container">

        <div className="login-logo">
          🌱
        </div>

        <h1>Plantapet</h1>

        <p className="login-subtitulo">
          Entre na sua conta para cuidar das suas plantas
        </p>

        <form onSubmit={entrar}>

          <div className="login-campo">
            <label>E-mail</label>

            <input
              type="email"
              placeholder="Digite seu e-mail"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setErro("");
              }}
            />
          </div>

          <div className="login-campo">
            <label>Senha</label>

            <input
              type="password"
              placeholder="Digite sua senha"
              value={senha}
              onChange={(event) => {
                setSenha(event.target.value);
                setErro("");
              }}
            />
          </div>

          {erro && (
            <div className="mensagem-erro">
              {erro}
            </div>
          )}

          <button
            type="submit"
            className="botao-login"
            disabled={carregando}
          >
            {carregando ? "Entrando..." : "Entrar"}
          </button>

        </form>

        <div className="cadastro-link">

          <span>
            Ainda não possui uma conta?
          </span>

          <button
            type="button"
            onClick={aoCriarConta}
          >
            Criar conta
          </button>

        </div>

      </div>
    </div>
  );
}

export default Login;
