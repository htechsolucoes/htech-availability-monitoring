// Funções compartilhadas pelas rotas /api/agent.
// Arquivos dentro de api/ que começam com "_" não viram rotas na Vercel.

const WTS_BASE_URL = "https://api.wts.chat/core/v1";

export const AVAILABILITY_VALUES = ["AVAILABLE", "UNAVAILABLE"];

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function wts(path, options = {}) {
  const response = await fetch(`${WTS_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${process.env.API_TOKEN}`,
      Accept: "application/json",
      // A lista da WTS fica em cache do lado deles; sem este cabeçalho ela
      // devolve a disponibilidade antiga por mais de 1 minuto após um PUT.
      "Cache-Control": "no-cache",
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    console.error(`WTS ${options.method || "GET"} ${path} -> ${response.status}: ${text.slice(0, 300)}`);
    throw new HttpError(502, "Erro ao comunicar com o CRM");
  }

  return response.json().catch(() => ({}));
}

export function isAdmin(agent) {
  return agent.isOwner === true || agent.profile === "ADMIN";
}

// Só os campos que a tela usa: nada de telefone, e-mail ou departamentos.
export function publicAgent(agent) {
  return {
    id: agent.id,
    userId: agent.userId,
    name: agent.name,
    profile: agent.profile,
    isOwner: agent.isOwner === true,
    availability: agent.availability,
    updatedAt: agent.updatedAt
  };
}

// Identifica quem está usando o app a partir da conta e do usuário que a
// plataforma coloca na URL. O "Id do usuário" pode ser o userId ou o id do
// atendente na WTS; aceitamos os dois.
export async function resolveRequester(accountId, userId) {
  if (!accountId || !userId) {
    throw new HttpError(400, "Conta e usuário são obrigatórios");
  }

  const agents = await wts("/agent");

  if (!Array.isArray(agents)) {
    throw new HttpError(502, "Resposta inválida do CRM");
  }

  const companyAgents = agents.filter(agent => agent.companyId === accountId);

  if (companyAgents.length === 0) {
    throw new HttpError(403, "Conta não encontrada");
  }

  // Super admin da Htech: não faz parte da conta do cliente, mas vê e altera
  // todos os atendentes dela. O ID vem da variável SUPER_ADMIN_ID na Vercel.
  const superAdminId = (process.env.SUPER_ADMIN_ID || "").trim();

  if (superAdminId && userId === superAdminId) {
    return {
      me: { id: superAdminId, userId: superAdminId, profile: "ADMIN", isSuperAdmin: true },
      companyAgents
    };
  }

  const me = companyAgents.find(
    agent => agent.userId === userId || agent.id === userId
  );

  if (!me) {
    throw new HttpError(403, "Usuário não encontrado nesta conta");
  }

  return { me, companyAgents };
}

export function sendError(res, err) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  console.error(err);
  return res.status(500).json({ error: "Erro interno" });
}
