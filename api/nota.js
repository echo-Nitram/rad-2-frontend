// Redacta con IA una nota para el asistente a partir del texto de un documento (PDF, circular, guía).
const corto = (s, n) => String(s ?? '').slice(0, n)
const SIS = `Sos redactor de la base de conocimiento del asistente de RAD 2.0 (DNPI, Uruguay). Te paso el texto de un documento. Escribí UNA nota en español rioplatense, clara y neutra, de hasta 1200 caracteres, con lo que el asistente necesita saber para responder a quienes presentan marcas, patentes, software o escritos: criterios, plazos, requisitos, montos, fechas de vigencia y excepciones. Reglas: usá solo lo que dice el documento; no inventes datos; si hay cifras, fechas o artículos, conservalos exactos; no des asesoramiento legal; sin saludo ni introducción; texto corrido o viñetas cortas con guiones. Si el documento no aporta nada útil para eso, respondé solo: SIN_CONTENIDO_UTIL.`
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST' })
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    const texto = corto(b.texto, 60000).trim(); if (texto.length < 40) return res.status(400).json({ error: 'texto insuficiente' })
    const user = `Documento: ${corto(b.nombre, 120) || 'sin nombre'}\n\n${texto}`
    let t
    if (process.env.ANTHROPIC_API_KEY) {
      const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: process.env.ASISTENTE_MODEL_ANTHROPIC || 'claude-haiku-5-5', max_tokens: 900, thinking: { type: 'disabled' }, system: SIS, messages: [{ role: 'user', content: user }] }) })
      if (!r.ok) return res.status(502).json({ error: 'anthropic ' + r.status })
      t = (await r.json()).content?.map((c) => c.text || '').join('')
    } else {
      const key = process.env.AI_GATEWAY_API_KEY || req.headers['x-vercel-oidc-token'] || process.env.VERCEL_OIDC_TOKEN
      if (!key) return res.status(503).json({ error: 'sin credenciales' })
      const r = await fetch('https://ai-gateway.vercel.sh/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: process.env.ASISTENTE_MODEL || 'anthropic/claude-haiku-5.5', max_tokens: 900, temperature: 0.2, messages: [{ role: 'system', content: SIS }, { role: 'user', content: user }] }) })
      if (!r.ok) return res.status(502).json({ error: 'gateway ' + r.status })
      t = (await r.json()).choices?.[0]?.message?.content
    }
    if (!t) return res.status(502).json({ error: 'respuesta vacía' })
    res.status(200).json({ nota: corto(t.trim(), 1500) })
  } catch (e) { res.status(500).json({ error: String(e.message || e) }) }
}
