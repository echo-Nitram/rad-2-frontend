import { TASAS, UI_VALOR, pesos, fmt, fmtUI } from './tasas.js'
// Fuentes que usa el asistente. En el sistema real: documentos cargados por funcionarios + tasas desde SPO.
export const FUENTES = [
  { id: 'tasas', n: 'Tasas en U.I.', s: `Sincronizado con SPO. U.I. ${UI_VALOR} al 1/12/2026.`, auto: true },
  { id: 'guia', n: 'Guía de examen de marcas', s: 'PDF · versión cargada el 20/10/2026 (ejemplo)' },
  { id: 'circular', n: 'Circular nueva (borrador)', s: 'Revisión pendiente de aprobación (ejemplo)' },
  { id: 'faq', n: 'Preguntas frecuentes de presentación', s: 'Texto · actualizado el 28/11/2026 (ejemplo)' },
]
export function responder(q) {
  q = q.toLowerCase()
  if (/cuest|tasa|precio|cu[aá]nto|pago/.test(q)) {
    const m = /mixt|emblem|logo/.test(q)
    const a = m ? TASAS.marcaMixta : TASAS.marcaDen, b = m ? TASAS.marcaMixtaAd : TASAS.marcaDenAd
    return `Una marca ${m ? 'emblemática o mixta' : 'denominativa'} de 1 clase cuesta ${fmtUI(a)} (hoy $ ${fmt(pesos(a))}) y cada clase adicional ${fmtUI(b)} ($ ${fmt(pesos(b))}). La U.I. vale ${UI_VALOR} y se actualiza todos los meses.`
  }
  if (/plazo|demora|tarda|notific/.test(q)) return 'Después de presentar, el examen de forma revisa la solicitud. Si hay observaciones recibís un aviso acá. Se da por notificado al abrirlo o al vencer el plazo.'
  if (/software|programa/.test(q)) return 'El registro de software es un trámite gratuito.'
  return 'Para una aplicación de reservas te sugiero la clase 9 (software) y la 39 (viajes). Marcalas en el paso de clases si describen tu actividad. No puedo anticipar si la marca será concedida.'
}
