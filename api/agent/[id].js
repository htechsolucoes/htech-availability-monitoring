// PUT /api/agent/{userId do atendente}
// Corpo: { availability, accountId, userId }  (accountId e userId de quem está usando)
// Cada usuário só altera a própria disponibilidade; administradores (ou o dono
// da conta) alteram a de qualquer atendente da conta.
import {
  AVAILABILITY_VALUES,
  HttpError,
  isAdmin,
  publicAgent,
  resolveRequester,
  sendError,
  wts
} from "../_lib/wts.js";

export default async function handler(req, res) {
  if (req.method !== "PUT") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { id } = req.query;
    const { availability, accountId, userId } = req.body || {};

    if (!AVAILABILITY_VALUES.includes(availability)) {
      throw new HttpError(400, "availability deve ser AVAILABLE ou UNAVAILABLE");
    }

    const { me, companyAgents } = await resolveRequester(accountId, userId);

    const target = companyAgents.find(agent => agent.userId === id || agent.id === id);

    if (!target) {
      throw new HttpError(404, "Atendente não encontrado nesta conta");
    }

    if (!isAdmin(me) && target.userId !== me.userId) {
      throw new HttpError(403, "Você só pode alterar a sua própria disponibilidade");
    }

    const updated = await wts(`/agent/${target.userId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/*+json" },
      body: JSON.stringify({ fields: ["Availability"], availability })
    });

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json(publicAgent({ ...target, ...updated }));
  } catch (err) {
    return sendError(res, err);
  }
}
