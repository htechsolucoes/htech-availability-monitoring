// GET /api/agent?accountId=...&userId=...
// Administradores (ou o dono da conta) recebem todos os atendentes da conta;
// os demais recebem só o próprio registro.
import { isAdmin, publicAgent, resolveRequester, sendError } from "../_lib/wts.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  try {
    const { accountId, userId } = req.query;
    const { me, companyAgents } = await resolveRequester(accountId, userId);

    const visible = isAdmin(me) ? companyAgents : [me];

    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json({
      me: { id: me.id, userId: me.userId, isAdmin: isAdmin(me) },
      agents: visible.map(publicAgent)
    });
  } catch (err) {
    return sendError(res, err);
  }
}
