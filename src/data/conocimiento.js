import { TASAS, UI_VALOR, pesos, fmt, fmtUI } from './tasas.js'
// Fuentes que usa el asistente. En el sistema real: documentos cargados por funcionarios + tasas desde SPO.
export const FUENTES = [
  { id: 'tasas', n: 'Tasas en U.I.', s: `Sincronizado con SPO. U.I. ${UI_VALOR} al 1/12/2026.`, auto: true },
  { id: 'guia', n: 'Guía de examen de marcas', s: 'PDF · versión cargada el 20/10/2026 (ejemplo)' },
  { id: 'circular', n: 'Circular nueva (borrador)', s: 'Revisión pendiente de aprobación (ejemplo)' },
  { id: 'faq', n: 'Preguntas frecuentes de presentación', s: 'Texto · actualizado el 28/11/2026 (ejemplo)' },
]
import { NIZA } from './niza.js'
const SIN = { app: [9, 42], aplicaci: [9, 42], software: [9, 42], program: [9, 42], web: [9, 42, 35], plataforma: [42, 35], celular: [9], ropa: [25], calzado: [25], zapat: [25], remera: [25], viaje: [39, 43], turismo: [39, 43], hotel: [43], restaurante: [43], comida: [29, 30, 43], cafe: [30, 43], café: [30, 43], vino: [33], cerveza: [32], bebida: [32, 33], tienda: [35], vender: [35], venta: [35], comercio: [35], publicidad: [35], marketing: [35], banco: [36], seguro: [36], inmobiliaria: [36], construcci: [37], transporte: [39], envio: [39], envío: [39], curso: [41], educaci: [41], escuela: [41], juego: [9, 28, 41], musica: [9, 41], música: [9, 41], salud: [44, 5], medic: [5, 44], farmacia: [5], cosmetic: [3], cosmétic: [3], perfume: [3], abogad: [45], jurídic: [45], limpieza: [3, 37], mueble: [20], auto: [12], bicicleta: [12], joya: [14] }
export function sugerirClases(q) {
  q = q.toLowerCase(); const out = new Map()
  Object.entries(SIN).forEach(([k, ns]) => { if (q.includes(k)) ns.forEach((n, j) => out.set(n, (out.get(n) || 0) + 10 - j)) })
  const ws = q.split(/[^a-záéíóúñ]+/).filter((w) => w.length > 4)
  NIZA.forEach((c) => { const t = (c.t + ' ' + c.ops.join(' ')).toLowerCase(); ws.forEach((w) => { if (t.includes(w.slice(0, 5))) out.set(c.n, (out.get(c.n) || 0) + 3) }) })
  return [...out.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n)
}
// Devuelve { t, src, clases? }. En el sistema real responde un modelo con las fuentes cargadas por DNPI.
export function responder(q) {
  const l = q.toLowerCase()
  if (/^(hola|buen|hey|qu[eé] tal)/.test(l.trim())) return { t: 'Hola. Puedo ayudarte con costos, clases de Niza, plazos y a completar el formulario. ¿Qué querés hacer?' }
  if (/cuest|tasa|precio|cu[aá]nto|pago|cobran/.test(l)) {
    const m = /mixt|emblem|logo/.test(l)
    const a = m ? TASAS.marcaMixta : TASAS.marcaDen, b = m ? TASAS.marcaMixtaAd : TASAS.marcaDenAd
    return { t: `Una marca ${m ? 'emblemática o mixta' : 'denominativa'} de 1 clase cuesta ${fmtUI(a)} (hoy $ ${fmt(pesos(a))}) y cada clase adicional ${fmtUI(b)} ($ ${fmt(pesos(b))}). La U.I. vale ${UI_VALOR} y se actualiza todos los meses. Pagás con la pasarela de Antel.`, src: 'Tasas en U.I. (SPO)' }
  }
  if (/plazo|demora|tarda|notific|aviso|observaci/.test(l)) return { t: 'Después de presentar, el examen de forma revisa la solicitud. Si hay observaciones recibís un aviso en la pestaña Avisos. La notificación se da por hecha al abrirla o al vencer el plazo, y en un estudio la recibe el estudio.', src: 'Preguntas frecuentes de presentación' }
  if (/software|programa/.test(l) && /registr|gratis|costo|cuest/.test(l)) return { t: 'El registro de software es un trámite gratuito.', src: 'Guía de registro de software' }
  if (/personaliz|descripci|mi propio texto/.test(l)) return { t: 'En cada clase podés elegir opciones de la lista o editar la descripción completa. Si la editás queda marcada como "Personalizado" y DNPI puede pedirte que la ajustes.', src: 'Guía de examen de marcas' }
  if (/niza|versi[oó]n|clases/.test(l) && !/qu[eé] clase|cu[aá]l/.test(l)) return { t: 'La clasificación de Niza tiene 45 clases: 34 de productos y 11 de servicios. Arriba del selector ves la versión que DNPI está usando.', src: 'Clasificación de Niza (OMPI)' }
  if (/prioridad/.test(l)) return { t: 'Si ya presentaste la misma marca en otro país hace menos de 6 meses, podés reclamar prioridad. Cargá país, fecha y número en el paso Representante.', src: 'Guía de examen de marcas' }
  if (/titular|qui[eé]n|persona/.test(l)) return { t: 'El titular es quien va a ser dueño de la marca. Puede ser quien solicita (botón "El titular soy yo") u otra persona o empresa.', src: 'Preguntas frecuentes de presentación' }
  const cl = sugerirClases(l)
  if (cl.length) return { t: `Por lo que describís, te sirven ${cl.map((n) => `la clase ${n} (${NIZA[n - 1].t.toLowerCase()})`).join(', ')}. Cada clase adicional se paga aparte. No puedo anticipar si la marca será concedida.`, src: 'Clasificación de Niza (OMPI)', clases: cl }
  return { t: 'No tengo ese dato cargado todavía. Probá con costos, plazos, clases o contame qué vendés o hacés y te sugiero clases.', src: null }
}
