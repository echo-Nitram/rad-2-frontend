// Consulta de Certificado PYME (DINAPYME) a través de la API del MIEM.
// La firma HMAC-SHA256 necesita un secreto, que no puede estar en el navegador: lo firma este servidor local (vite dev / vite preview).
// Hay que correr la maqueta desde un equipo con acceso a la red del MIEM. Variables en .env.local (no se sube a Git): ver .env.example.
import crypto from 'node:crypto'
import { loadEnv } from 'vite'

const URL_PROD = 'https://automatizacion.miem.gub.uy/api/pymes/consultar'
const RUTA = '/api/pymes/consultar'
const salida = (res, code, obj) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(obj)) }
const leer = (req) => new Promise((ok, no) => { let b = ''; req.on('data', (c) => { b += c; if (b.length > 2000) { no(new Error('grande')); req.destroy() } }); req.on('end', () => ok(b)); req.on('error', no) })

export async function consultar(rut, env) {
  const secreto = env.PYME_SECRET; const cliente = env.PYME_CLIENT_ID || 'NuevoRAD'; const url = env.PYME_URL || URL_PROD
  if (!secreto) return { http: 503, estado: 'error', mensaje: 'La consulta a DINAPYME no está configurada en este servidor (falta PYME_SECRET).' }
  const cuerpo = JSON.stringify({ rut }) // el mismo texto que se firma es el que se envía
  const firma = crypto.createHmac('sha256', secreto).update(cuerpo).digest('hex')
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), Number(env.PYME_TIMEOUT_MS) || 20000)
  try {
    const r = await fetch(url, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'x-client-id': cliente, 'x-signature': firma, 'x-request-seq': String(Date.now()) }, body: cuerpo })
    let j = null; try { j = await r.json() } catch {}
    if (r.status === 200 && j?.status === 'success') {
      if (j.encontrado && j.data) return { http: 200, estado: 'vigente', rut, razonSocial: j.data.razon_social, categoria: j.data.categoria, tipoSociedad: j.data.tipo_sociedad, vigencia: j.data.vigencia }
      return { http: 200, estado: 'sin_certificado', rut, mensaje: j.mensaje || 'No se encontró certificado PYME vigente para el RUT consultado.' }
    }
    const msg = { 400: 'El RUT no tiene el formato correcto (12 dígitos).', 401: 'El servicio rechazó la consulta (cliente o firma inválida). Avisá a Sistemas.', 502: 'DINAPYME no respondió correctamente.', 504: 'DINAPYME tardó demasiado en responder.' }
    return { http: r.status === 400 ? 400 : 502, estado: 'error', codigo: r.status, mensaje: msg[r.status] || `El servicio respondió con un error (${r.status}).` }
  } catch (e) { return { http: 504, estado: 'error', mensaje: e.name === 'AbortError' ? 'DINAPYME tardó demasiado en responder.' : 'No se pudo conectar con el servicio de DINAPYME. ¿Estás en la red del MIEM?' } } finally { clearTimeout(t) }
}

const montar = (server, env) => server.middlewares.use(async (req, res, next) => {
  if (!(req.url || '').startsWith(RUTA)) return next()
  if (req.method !== 'POST') return salida(res, 405, { estado: 'error', mensaje: 'Método no permitido.' })
  let rut = ''; try { rut = String(JSON.parse(await leer(req)).rut ?? '') } catch { return salida(res, 400, { estado: 'error', mensaje: 'Pedido inválido.' }) }
  rut = rut.replace(/\D/g, '')
  if (!/^\d{12}$/.test(rut)) return salida(res, 400, { estado: 'error', mensaje: 'El RUT tiene que tener 12 dígitos.' })
  const r = await consultar(rut, env); const { http, ...resto } = r; salida(res, http, resto) // nunca se devuelve el secreto ni la firma
})

export default function pymePlugin() {
  let env = {}
  return { name: 'pyme-dinapyme', config(_, { mode }) { env = loadEnv(mode, process.cwd(), 'PYME_') }, configureServer(s) { montar(s, env) }, configurePreviewServer(s) { montar(s, env) } }
}
