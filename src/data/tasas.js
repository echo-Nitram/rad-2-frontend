// Tasas en Unidades Indexadas (U.I.). Fuente: tarifario DNPI diciembre 2026.
// En el sistema real salen de SPO (CONCEPTO + UNIDADVIGENCIA). Acá son datos de ejemplo.
export const UI_VALOR = 6.7238 // valor de la U.I. al 1/12/2026
export const UI_FECHA = '1/12/2026'
export const TASAS = {
  marcaDen: 1121.03558, marcaDenAd: 672.62135,
  marcaMixta: 1569.44982, marcaMixtaAd: 896.828466,
  patenteInv: 2242.07117, reivExc10a50: 134.52427, reivExc50: 224.207117,
  modelo: 1121.03558,
  cambioDomicilio: 448.414233, cambioNombre: 448.414233,
  transferencia: 1121.03558, licencia: 1569.44982, vista: 0, software: 0,
}
export const pesos = (ui) => Math.round(ui * UI_VALOR * 100) / 100
export const fmt = (n) => n.toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
export const fmtUI = (n) => n.toLocaleString('es-UY', { maximumFractionDigits: 6 }) + ' U.I.'
export function lineasMarca(mixta, clases) {
  const l = []
  if (clases >= 1) l.push({ label: mixta ? 'Marca emblemática o mixta, 1 clase' : 'Marca denominativa, 1 clase', ui: mixta ? TASAS.marcaMixta : TASAS.marcaDen, k: 'marca1' })
  if (clases > 1) l.push({ label: `Clases adicionales (${clases - 1})`, ui: (clases - 1) * (mixta ? TASAS.marcaMixtaAd : TASAS.marcaDenAd), k: 'marcaAd' })
  return l
}
export function lineasPatente(invencion, reiv) {
  if (!invencion) return [{ label: 'Modelo de utilidad o diseño', ui: TASAS.modelo, k: 'modelo' }]
  const l = [{ label: 'Patente de invención (hasta 10 reivindicaciones)', ui: TASAS.patenteInv, k: 'patente' }]
  const a = Math.max(0, Math.min(reiv, 50) - 10), b = Math.max(0, reiv - 50)
  if (a) l.push({ label: `Reivindicaciones 11 a 50 (${a})`, ui: a * TASAS.reivExc10a50, k: 'reiv' })
  if (b) l.push({ label: `Reivindicaciones sobre 50 (${b})`, ui: b * TASAS.reivExc50, k: 'reiv' })
  return l
}
export const totalUI = (lineas) => lineas.reduce((a, l) => a + l.ui, 0)
export const totalPesos = (lineas) => lineas.reduce((a, l) => a + pesos(l.ui), 0)

// Descuentos: regla = { id, nombre, pct, activo, aplica: { [servicio]: true } }. pyme = { estado: 'Vigente', hasta }.
export const SERVICIOS = [['marca1', 'Marca, primera clase'], ['marcaAd', 'Marca, clases adicionales'], ['patente', 'Patente de invención'], ['reiv', 'Reivindicaciones adicionales'], ['modelo', 'Modelo de utilidad o diseño'], ['escrito', 'Escritos (domicilio, nombre, transferencia, licencia)']]
export const DESC_DEF = [{ id: 'pyme', nombre: 'Mipyme con certificado vigente', pct: 90, activo: true, aplica: { marca1: true, marcaAd: true, patente: true, reiv: true, modelo: true, escrito: false } }]
export function conDescuento(lineas, pyme, reglas) {
  const r = (reglas || []).find((x) => x.id === 'pyme')
  if (!r || !r.activo || pyme?.estado !== 'Vigente') return lineas
  const base = lineas.filter((l) => l.k && r.aplica[l.k]).reduce((a, l) => a + l.ui, 0)
  if (!base) return lineas
  return [...lineas, { label: `Descuento ${r.nombre} (${r.pct}%)`, ui: -Math.round(base * r.pct) / 100, k: 'desc' }]
}
