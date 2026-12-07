// Tasas en Unidades Indexadas (U.I.). Fuente: tarifario DNPI diciembre 2026.
// En el sistema real salen de SPO (CONCEPTO + UNIDADVIGENCIA). Acá son datos de ejemplo.
export const UI_VALOR = 6.7238 // valor de la U.I. al 1/12/2026
export const UI_FECHA = '1/12/2026'
import { tasa, TARIFARIO } from './tarifario.js'
// Atajos a tasas de uso frecuente (la fuente es el tarifario completo).
export const TASAS = {
  marcaDen: tasa('M1.1'), marcaDenAd: tasa('M1.2'), marcaMixta: tasa('M1.3'), marcaMixtaAd: tasa('M1.4'),
  patenteInv: tasa('PB1.1'), reivExc10a50: tasa('PB1.2'), reivExc50: tasa('PB1.3'), modelo: tasa('PB1.4'),
  cambioDomicilio: tasa('M12'), cambioNombre: tasa('M13'), transferencia: tasa('M11.1'), licencia: tasa('M14.2'), vista: 0, software: 0,
}
export const pesos = (ui) => Math.round(ui * UI_VALOR * 100) / 100
export const fmt = (n) => n.toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmtUI = (n) => n.toLocaleString('es-UY', { maximumFractionDigits: 6 }) + ' U.I.'
export function lineasMarca(mixta, clases) {
  const l = []
  if (clases >= 1) l.push({ label: mixta ? 'Marca emblemática o mixta, 1 clase' : 'Marca denominativa, 1 clase', ui: mixta ? TASAS.marcaMixta : TASAS.marcaDen, k: mixta ? 'M1.3' : 'M1.1' })
  if (clases > 1) l.push({ label: `Clases adicionales (${clases - 1})`, ui: (clases - 1) * (mixta ? TASAS.marcaMixtaAd : TASAS.marcaDenAd), k: mixta ? 'M1.4' : 'M1.2' })
  return l
}
export function lineasPatente(invencion, reiv) {
  if (!invencion) return [{ label: 'Modelo de utilidad o diseño', ui: TASAS.modelo, k: 'PB1.4' }]
  const l = [{ label: 'Patente de invención (hasta 10 reivindicaciones)', ui: TASAS.patenteInv, k: 'PB1.1' }]
  const a = Math.max(0, Math.min(reiv, 50) - 10), b = Math.max(0, reiv - 50)
  if (a) l.push({ label: `Reivindicaciones 11 a 50 (${a})`, ui: a * TASAS.reivExc10a50, k: 'PB1.2' })
  if (b) l.push({ label: `Reivindicaciones sobre 50 (${b})`, ui: b * TASAS.reivExc50, k: 'PB1.3' })
  return l
}
export const totalUI = (lineas) => lineas.reduce((a, l) => a + l.ui, 0)
export const totalPesos = (lineas) => lineas.reduce((a, l) => a + pesos(l.ui), 0)

// Descuentos: regla = { id, nombre, pct, activo, verif: 'dinapyme' | 'declaracion', requisito, aplica: { [servicio]: true } }.
// Cada servicio (tasa) se descuenta por separado. Si una tasa califica para más de un descuento elegido, se aplica el mayor (no se acumulan).
export const SERVICIOS = TARIFARIO.filter((t) => t.ui).map((t) => [t.id, `${t.grupo}: ${t.concepto}`])
const APLICA_SOL = { 'M1.1': true, 'M1.2': true, 'M1.3': true, 'M1.4': true, 'PB1.1': true, 'PB1.2': true, 'PB1.3': true, 'PB1.4': true }
// Escala de la Guía de examen 2024 (arts. 337 y 338 de la Ley 19.355 y Decreto 351/017); DNPI puede cambiarla desde Admin.
export const DESC_DEF = [
  { id: 'pyme', nombre: 'Pyme con certificado DINAPYME vigente', pct: 80, activo: true, verif: 'dinapyme', requisito: 'Certificado Pyme vigente de DINAPYME, en un único PDF', aplica: { ...APLICA_SOL } },
  { id: 'publica', nombre: 'Institución pública', pct: 70, activo: true, verif: 'declaracion', requisito: 'Documentación que acredite que es un organismo del Estado, gobierno departamental, ente, servicio descentralizado o persona pública no estatal, en un único PDF', aplica: { ...APLICA_SOL } },
  { id: 'centro', nombre: 'Centro de investigación', pct: 60, activo: true, verif: 'declaracion', requisito: 'Documentación que acredite que es un centro de investigación de participación pública, o público-privada sin fines de lucro, en un único PDF', aplica: { ...APLICA_SOL } },
]
export const verifDe = (r) => r.verif || (r.id === 'pyme' ? 'dinapyme' : 'declaracion')
// sel = { [idDescuento]: { estado: 'Vigente' | 'Declarado' | ... } }
export function conDescuento(lineas, sel, reglas) {
  const act = (reglas || []).filter((r) => r.activo && ['Vigente', 'Declarado'].includes(sel?.[r.id]?.estado))
  if (!act.length) return lineas
  const por = {}
  lineas.forEach((l) => { if (!l.k || l.ui <= 0) return; const m = act.filter((r) => r.aplica?.[l.k]).sort((a, b) => b.pct - a.pct)[0]; if (m) por[m.id] = (por[m.id] || 0) + l.ui * m.pct / 100 })
  const extra = act.filter((r) => por[r.id]).map((r) => ({ label: `Descuento ${r.nombre} (${r.pct}%)`, ui: -Math.round(por[r.id] * 1e6) / 1e6, k: 'desc' }))
  return [...lineas, ...extra]
}
