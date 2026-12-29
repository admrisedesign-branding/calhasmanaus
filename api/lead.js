// Recebe o formulário do site e repassa ao Capta. O código de captação fica só
// na Vercel (CAPTA_CALHAS_INGEST_TOKEN), nunca na página.
const DESTINO = 'https://capta.riseagencia.com/api/capta-ingest';
const CAMPOS = ['nome', 'contato', 'origem', 'respostas', 'extra', 'utm'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const token = process.env.CAPTA_CALHAS_INGEST_TOKEN;
  if (!token) {
    console.error('[lead] falta CAPTA_CALHAS_INGEST_TOKEN');
    return res.status(500).json({ error: 'Formulário não configurado.' });
  }
  let corpo = req.body;
  try { if (typeof corpo === 'string') corpo = JSON.parse(corpo); } catch (e) { corpo = null; }
  if (!corpo || typeof corpo !== 'object') return res.status(400).json({ error: 'Envio inválido.' });

  const envio = { slug: 'calhas-manaus', token };
  for (const c of CAMPOS) if (corpo[c] !== undefined) envio[c] = corpo[c];

  try {
    const r = await fetch(DESTINO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(envio) });
    if (!r.ok) console.error('[lead] o Capta recusou:', r.status);
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok });
  } catch (e) {
    console.error('[lead] sem resposta do Capta');
    return res.status(502).json({ ok: false });
  }
};
