
import express from "express";
import cors from "cors";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import "dotenv/config";

const app = express();
const PORTA = 3333;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const caminhoDados = path.resolve(
  __dirname,
  "../../dados/plantapet.json"
);

const scrypt = promisify(crypto.scrypt);

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());

// ========================================
// ARMAZENAMENTO JSON
// ========================================

async function lerDados() {
  try {
    const conteudo = await fs.readFile(caminhoDados, "utf-8");
    const dados = JSON.parse(conteudo);

    dados.usuarios ??= [];
    dados.plantas ??= [];
    dados.notificacoes ??= [];

    return dados;
  } catch (erro) {
    if (erro.code === "ENOENT") {
      const dadosIniciais = {
        usuarios: [],
        plantas: [],
        notificacoes: []
      };

      await salvarDados(dadosIniciais);
      return dadosIniciais;
    }

    throw erro;
  }
}

async function salvarDados(dados) {
  await fs.mkdir(path.dirname(caminhoDados), {
    recursive: true
  });

  await fs.writeFile(
    caminhoDados,
    JSON.stringify(dados, null, 2),
    "utf-8"
  );
}

// ========================================
// SENHAS E USUÁRIOS
// ========================================

async function gerarHashSenha(senha) {
  const salt = crypto.randomBytes(16).toString("hex");

  const hash = await scrypt(senha, salt, 64);

  return `${salt}:${hash.toString("hex")}`;
}

async function verificarSenha(senha, senhaArmazenada) {
  const [salt, hashOriginal] = senhaArmazenada.split(":");

  if (!salt || !hashOriginal) {
    return false;
  }

  const hashCalculado = await scrypt(senha, salt, 64);

  const hashBuffer = Buffer.from(hashOriginal, "hex");

  return (
    hashBuffer.length === hashCalculado.length &&
    crypto.timingSafeEqual(hashBuffer, hashCalculado)
  );
}

function usuarioPublico(usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email
  };
}

function gerarToken() {
  return crypto.randomBytes(32).toString("hex");
}

// ========================================
// AUTENTICAÇÃO
// ========================================

async function autenticar(req, res, next) {
  try {
    const cabecalho = req.headers.authorization;

    if (!cabecalho || !cabecalho.startsWith("Bearer ")) {
      return res.status(401).json({
        mensagem: "Você precisa fazer login."
      });
    }

    const token = cabecalho.substring(7);

    const dados = await lerDados();

    const usuario = dados.usuarios.find(
      (item) => item.token === token
    );

    if (!usuario) {
      return res.status(401).json({
        mensagem: "Sessão inválida. Faça login novamente."
      });
    }

    req.usuario = usuario;
    req.dados = dados;

    next();
  } catch (erro) {
    console.error("Erro na autenticação:", erro);

    return res.status(500).json({
      mensagem: "Erro ao verificar autenticação."
    });
  }
}

// ========================================
// TESTE DO SERVIDOR
// ========================================

app.get("/health", async (_req, res) => {
  try {
    await lerDados();

    res.json({
      status: "online",
      mensagem: "Servidor local da PlantaPet funcionando!",
      armazenamento: "JSON"
    });
  } catch (erro) {
    console.error("Erro ao verificar o servidor:", erro);

    res.status(500).json({
      status: "erro",
      mensagem: "Não foi possível acessar os dados locais."
    });
  }
});

// ========================================
// CADASTRO
// ========================================

app.post("/api/auth/cadastro", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos."
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        mensagem: "A senha precisa ter pelo menos 6 caracteres."
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const dados = await lerDados();

    const usuarioExistente = dados.usuarios.find(
      (usuario) => usuario.email === emailNormalizado
    );

    if (usuarioExistente) {
      return res.status(409).json({
        mensagem: "Este e-mail já está cadastrado."
      });
    }

    const novoUsuario = {
      id: crypto.randomUUID(),
      nome: nome.trim(),
      email: emailNormalizado,
      senhaHash: await gerarHashSenha(senha),
      token: gerarToken(),
      criadoEm: new Date().toISOString()
    };

    dados.usuarios.push(novoUsuario);

    await salvarDados(dados);

    res.status(201).json({
      mensagem: "Cadastro realizado com sucesso!",
      token: novoUsuario.token,
      usuario: usuarioPublico(novoUsuario)
    });
  } catch (erro) {
    console.error("Erro no cadastro:", erro);

    res.status(500).json({
      mensagem: "Não foi possível realizar o cadastro."
    });
  }
});

// ========================================
// LOGIN
// ========================================

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({
        mensagem: "Informe seu e-mail e sua senha."
      });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const dados = await lerDados();

    const usuario = dados.usuarios.find(
      (item) => item.email === emailNormalizado
    );

    if (!usuario) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    const senhaCorreta = await verificarSenha(
      senha,
      usuario.senhaHash
    );

    if (!senhaCorreta) {
      return res.status(401).json({
        mensagem: "E-mail ou senha incorretos."
      });
    }

    usuario.token = gerarToken();

    await salvarDados(dados);

    res.json({
      mensagem: "Login realizado com sucesso!",
      token: usuario.token,
      usuario: usuarioPublico(usuario)
    });
  } catch (erro) {
    console.error("Erro no login:", erro);

    res.status(500).json({
      mensagem: "Não foi possível realizar o login."
    });
  }
});

// ========================================
// USUÁRIO LOGADO
// ========================================

app.get("/api/auth/me", autenticar, (req, res) => {
  res.json({
    usuario: usuarioPublico(req.usuario)
  });
});

// ========================================
// LOGOUT
// ========================================

app.post("/api/auth/logout", autenticar, async (req, res) => {
  try {
    req.usuario.token = null;

    await salvarDados(req.dados);

    res.json({
      mensagem: "Logout realizado com sucesso!"
    });
  } catch (erro) {
    console.error("Erro no logout:", erro);

    res.status(500).json({
      mensagem: "Não foi possível encerrar a sessão."
    });
  }
});

// ========================================
// CONSULTAR PLANTAS DO USUÁRIO
// ========================================

app.get("/api/plantas", autenticar, (req, res) => {
  const plantas = req.dados.plantas.filter(
    (planta) => planta.usuario_id === req.usuario.id
  );

  res.json(plantas);
});

// ========================================
// CADASTRAR PLANTA
// ========================================

app.post("/api/plantas", autenticar, async (req, res) => {
  try {
    const novaPlanta = {
      ...req.body,
      id: crypto.randomUUID(),
      usuario_id: req.usuario.id,
      criadaEm: new Date().toISOString()
    };

    delete novaPlanta.token;

    req.dados.plantas.push(novaPlanta);

    await salvarDados(req.dados);

    res.status(201).json(novaPlanta);
  } catch (erro) {
    console.error("Erro ao cadastrar planta:", erro);

    res.status(500).json({
      mensagem: "Não foi possível cadastrar a planta."
    });
  }
});

// ========================================
// EDITAR PLANTA
// ========================================

app.put("/api/plantas/:id", autenticar, async (req, res) => {
  try {
    const indice = req.dados.plantas.findIndex(
      (planta) =>
        planta.id === req.params.id &&
        planta.usuario_id === req.usuario.id
    );

    if (indice === -1) {
      return res.status(404).json({
        mensagem: "Planta não encontrada."
      });
    }

    const plantaAtualizada = {
      ...req.dados.plantas[indice],
      ...req.body,
      id: req.dados.plantas[indice].id,
      usuario_id: req.usuario.id
    };

    req.dados.plantas[indice] = plantaAtualizada;

    await salvarDados(req.dados);

    res.json(plantaAtualizada);
  } catch (erro) {
    console.error("Erro ao editar planta:", erro);

    res.status(500).json({
      mensagem: "Não foi possível atualizar a planta."
    });
  }
});

// ========================================
// EXCLUIR PLANTA
// ========================================

app.delete("/api/plantas/:id", autenticar, async (req, res) => {
  try {
    const indice = req.dados.plantas.findIndex(
      (planta) =>
        planta.id === req.params.id &&
        planta.usuario_id === req.usuario.id
    );

    if (indice === -1) {
      return res.status(404).json({
        mensagem: "Planta não encontrada."
      });
    }

    req.dados.plantas.splice(indice, 1);

    await salvarDados(req.dados);

    res.json({
      mensagem: "Planta excluída com sucesso!"
    });
  } catch (erro) {
    console.error("Erro ao excluir planta:", erro);

    res.status(500).json({
      mensagem: "Não foi possível excluir a planta."
    });
  }
});

// ========================================
// CONSULTAR DADOS DO USUÁRIO
// ========================================

app.get("/api/dados", autenticar, (req, res) => {
  const plantas = req.dados.plantas.filter(
    (planta) => planta.usuario_id === req.usuario.id
  );

  const notificacoes = req.dados.notificacoes.filter(
    (notificacao) => notificacao.usuario_id === req.usuario.id
  );

  res.json({
    usuario: usuarioPublico(req.usuario),
    plantas,
    notificacoes
  });
});

// ========================================
// INICIALIZAÇÃO
// ========================================

app.listen(PORTA, "127.0.0.1", () => {
  console.log("-----------------------------------");
  console.log(" PlantaPet - Servidor Local");
  console.log("-----------------------------------");
  console.log(` Servidor: http://localhost:${PORTA}`);
  console.log(` Teste:    http://localhost:${PORTA}/health`);
  console.log("-----------------------------------");
});

app.post("/api/assistente-ia", autenticar, async (req, res) => {
  try {
    const GROQ_API_KEY = process.env.GROQ_API_KEY;

    if (!GROQ_API_KEY) {
      return res.status(503).json({
        mensagem: "A chave da Groq não está configurada no servidor.",
      });
    }

    const { mensagens, planta } = req.body;

    if (!Array.isArray(mensagens) || mensagens.length === 0) {
      return res.status(400).json({
        mensagem: "Envie uma mensagem para a assistente.",
      });
    }

    const mensagensValidas = mensagens
      .filter(
        (mensagem) =>
          mensagem &&
          ["user", "assistant"].includes(mensagem.role) &&
          typeof mensagem.content === "string" &&
          mensagem.content.trim()
      )
      .slice(-12)
      .map((mensagem) => ({
        role: mensagem.role,
        content: mensagem.content.slice(0, 1000),
      }));

    if (mensagensValidas.length === 0) {
      return res.status(400).json({
        mensagem: "Nenhuma mensagem válida foi enviada.",
      });
    }

    const contextoPlanta = planta
      ? `
Planta acompanhada:
Nome: ${String(planta.nome || "Não informado")}
Tipo: ${String(planta.tipo || "Não informado")}
Umidade atual: ${planta.umidade ?? "Não informada"}%
Umidade ideal: ${String(planta.umidadeIdeal || "Não informada")}
`
      : "O usuário ainda não selecionou uma planta.";

    const mensagensAPI = [
      {
        role: "system",
        content: `
Você é o Assistente IA do PlantaPet, especialista em plantas,
jardinagem e cuidados com vegetais.

Seu objetivo é ajudar os usuários a cuidar melhor das plantas.

Responda sempre em português brasileiro.
Seja educado, claro, amigável e objetivo.
Explique os cuidados com linguagem simples.

Ajude com dúvidas sobre:
- Irrigação;
- Umidade;
- Iluminação;
- Adubação;
- Pragas e doenças;
- Identificação de problemas;
- Cuidados específicos por espécie.

Utilize as informações da planta selecionada para personalizar suas respostas.
Nunca invente leituras do sensor.
Se não tiver informações suficientes, faça perguntas.

CONTEXTO DA PLANTA:
${contextoPlanta}
        `,
      },
      ...mensagensValidas,
    ];

    const respostaGroq = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: mensagensAPI,
          temperature: 0.7,
          max_tokens: 800,
        }),
        signal: AbortSignal.timeout(30000),
      }
    );

    const dados = await respostaGroq.json();

    if (!respostaGroq.ok) {
      console.error("Erro da Groq:", dados);

      return res.status(502).json({
        mensagem:
          dados.error?.message ||
          "Não foi possível obter uma resposta da inteligência artificial.",
      });
    }

    const resposta = dados.choices?.[0]?.message?.content;

    if (!resposta) {
      return res.status(502).json({
        mensagem: "A inteligência artificial não retornou uma resposta.",
      });
    }

    return res.json({ resposta });
  } catch (erro) {
    console.error("Erro no Assistente IA:", erro);

    return res.status(500).json({
      mensagem:
        erro.name === "TimeoutError"
          ? "A inteligência artificial demorou muito para responder. Tente novamente."
          : "Ocorreu um erro ao consultar a inteligência artificial.",
    });
  }
});
