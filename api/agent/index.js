// api/agent/index.js
export default async function handler(req, res) {
  try {
    const response = await fetch("https://api.wts.chat/core/v1/agent", {
      headers: {
        "Authorization": `Bearer ${process.env.API_TOKEN}`,
        "Accept": "application/json",
        // A lista da WTS fica em cache do lado deles; sem este cabeçalho ela
        // devolve a disponibilidade antiga por mais de 1 minuto após um PUT.
        "Cache-Control": "no-cache"
      }
    });

    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: text });
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: "Erro ao buscar dados do CRM" });
  }
}