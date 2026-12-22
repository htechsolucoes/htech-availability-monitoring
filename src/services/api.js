// A plataforma abre o app como /{Id da conta}/{Id do usuário}.
export function getSession() {
  const [accountId, userId] = window.location.pathname
    .split("/")
    .filter(Boolean)
    .map(decodeURIComponent);

  return accountId && userId ? { accountId, userId } : null;
}

async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {})
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(data?.error || `Erro ${response.status} ao falar com o servidor`);
    error.status = response.status;
    throw error;
  }

  return data;
}

function normalizeUser(user, me) {
  return {
    id: user.id,
    userId: user.userId,
    name: user.name,
    profile: translateProfile(user.profile || user.role),
    available: user.available || user.availability,
    isOwner: user.isOwner === true,
    isMe: user.userId === me?.userId,
    // se quem está usando o app pode ver e alterar todos os atendentes
    viewerIsAdmin: me?.isAdmin === true,
    since: user.since || null,
    color: user.color || "#3E7BD6",
    updatedAt: user.updatedAt || null
  };
}

function translateProfile(profile) {
  const profiles = {
    ADMIN: "Administrador",
    AGENT: "Atendente",
    // atendente restrito aparece como atendente comum na tela
    RESTRICTED_AGENT: "Atendente"
  };

  return profiles[profile] || profile || "";
}

function requireSession() {
  const session = getSession();

  if (!session) {
    throw new Error("Link sem a conta e o usuário. Abra o app pela plataforma.");
  }

  return session;
}

// Administradores recebem todos os atendentes da conta; os demais, só o próprio.
export async function fetchUsers() {
  const { accountId, userId } = requireSession();
  const params = new URLSearchParams({ accountId, userId });
  const data = await request(`/agent?${params}`);

  if (!Array.isArray(data?.agents)) {
    throw new Error("Resposta de usuários inválida");
  }

  return data.agents.map(user => normalizeUser(user, data.me));
}

export async function updateUserAvailability(targetUserId, availability) {
  const { accountId, userId } = requireSession();

  return request(`/agent/${encodeURIComponent(targetUserId)}`, {
    method: "PUT",
    body: JSON.stringify({ availability, accountId, userId })
  });
}
