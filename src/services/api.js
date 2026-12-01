
const API_URL = "http://localhost:3333";

const CHAVE_TOKEN = "plantapet_token";

// ========================================
// TOKEN DE AUTENTICAÇÃO
// ========================================

export function salvarToken(token) {
  localStorage.setItem(CHAVE_TOKEN, token);
}

export function obterToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

export function removerToken() {
  localStorage.removeItem(CHAVE_TOKEN);
}

// ========================================
// REQUISIÇÕES AO SERVIDOR
// ========================================

async function requisicaoApi(endpoint, opcoes = {}) {
  try {
    const token = obterToken();

    const headers = {
      "Content-Type": "application/json",
      ...opcoes.headers
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const resposta = await fetch(`${API_URL}${endpoint}`, {
      ...opcoes,
      headers
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(
        dados.mensagem || "Não foi possível realizar a operação."
      );
    }

    return dados;
  } catch (erro) {
    console.error("Erro na comunicação com a PlantaPet:", erro);

    throw new Error(
      erro.message === "Failed to fetch"
        ? "Não foi possível conectar ao servidor local da PlantaPet."
        : erro.message
    );
  }
}

// ========================================
// SERVIDOR
// ========================================

export async function verificarServidorLocal() {
  return requisicaoApi("/health");
}

// ========================================
// CADASTRO
// ========================================

export async function cadastrarUsuario(nome, email, senha) {
  const dados = await requisicaoApi("/api/auth/cadastro", {
    method: "POST",
    body: JSON.stringify({
      nome,
      email,
      senha
    })
  });

  salvarToken(dados.token);

  return dados;
}

// ========================================
// LOGIN
// ========================================

export async function fazerLogin(email, senha) {
  const dados = await requisicaoApi("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email,
      senha
    })
  });

  salvarToken(dados.token);

  return dados;
}

// ========================================
// VERIFICAR SESSÃO
// ========================================

export async function buscarUsuarioLogado() {
  return requisicaoApi("/api/auth/me");
}

// ========================================
// LOGOUT
// ========================================

export async function fazerLogout() {
  try {
    if (obterToken()) {
      await requisicaoApi("/api/auth/logout", {
        method: "POST"
      });
    }
  } finally {
    removerToken();
  }
}

// ========================================
// CONSULTAR DADOS
// ========================================

export async function buscarDadosLocais() {
  return requisicaoApi("/api/dados");
}

// ========================================
// PLANTAS
// ========================================

export async function buscarPlantas() {
  return requisicaoApi("/api/plantas");
}

export async function enviarDadosLocais(endpoint, dados) {
  return requisicaoApi(endpoint, {
    method: "POST",
    body: JSON.stringify(dados)
  });
}

export async function atualizarDadosLocais(endpoint, dados) {
  return requisicaoApi(endpoint, {
    method: "PUT",
    body: JSON.stringify(dados)
  });
}

export async function excluirDadosLocais(endpoint) {
  return requisicaoApi(endpoint, {
    method: "DELETE"
  });
}

export async function consultarAssistenteIA(mensagens, planta) {
  return requisicaoApi("/api/assistente-ia", {
    method: "POST",
    body: JSON.stringify({
      mensagens,
      planta,
    }),
  });
}