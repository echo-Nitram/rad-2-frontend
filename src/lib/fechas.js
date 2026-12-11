import { pl } from './plural.js'
// Utilidades de fechas para plazos (los plazos reales los informa IPAS).
export const fechaDe = (dm) => { const m = /^(\d{1,2})\/(\d{1,2})/.exec(dm || ''); if (!m) return null; const h = new Date(); h.setHours(0, 0, 0, 0); const d = new Date(h.getFullYear(), +m[2] - 1, +m[1]); if (d < h && h - d > 30 * 864e5) d.setFullYear(d.getFullYear() + 1); return d }
export const hoy0 = () => { const h = new Date(); h.setHours(0, 0, 0, 0); return h }
export const diasHasta = (d) => Math.round((d - hoy0()) / 864e5)
export const fmtFecha = (iso) => { const d = new Date(iso + 'T00:00:00'); return isNaN(d) ? iso : d.toLocaleDateString('es-UY') }
// El número de expediente va en el título del aviso: "Resolución · 000002 · LUMEN".
export const expDeAviso = (t) => (String(t || '').split(' · ')[1] || '').trim()
export const cuandoTxt = (dias) => (dias < 0 ? `venció hace ${pl(-dias, 'día', 'días')}` : dias === 0 ? 'vence hoy' : `faltan ${pl(dias, 'día', 'días')}`)

// Días hábiles: sin sábados, domingos ni feriados no laborables. Feriados fijos de Uruguay más Carnaval y Semana de Turismo (se calculan con la Pascua).
// Aproximación para la maqueta: los feriados trasladables (Ley 16.805) no se mueven. En el sistema real los plazos los calcula IPAS.
const pascua = (y) => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mes - 1, dia) }
const suma = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const FIJOS = [[1, 1], [19, 4], [1, 5], [18, 5], [19, 6], [18, 7], [25, 8], [12, 10], [2, 11], [25, 12]]
export const feriados = (y) => { const p = pascua(y); return new Set([...FIJOS.map(([d, m]) => new Date(y, m - 1, d)), suma(p, -48), suma(p, -47), suma(p, -3), suma(p, -2)].map((d) => d.toDateString())) }
export const esHabil = (d) => d.getDay() % 6 !== 0 && !feriados(d.getFullYear()).has(d.toDateString())
// Días hábiles que faltan hasta la fecha (0 = vence hoy; negativo = ya venció). No cuenta el día de hoy.
export const habilesHasta = (d) => { const h = hoy0(); if (d.getTime() === h.getTime()) return 0; const sg = d > h ? 1 : -1; let n = 0; const x = new Date(h); while (x.getTime() !== d.getTime()) { x.setDate(x.getDate() + sg); if (esHabil(x)) n += sg } return n }
export const habilesTxt = (n) => (n < 0 ? `venció hace ${pl(-n, 'día hábil', 'días hábiles')}` : n === 0 ? 'vence hoy' : `en ${pl(n, 'día hábil', 'días hábiles')}`)
// Nivel de alerta dentro de RAD según los días hábiles que faltan: 3 = vencido o hoy/mañana, 2 = hasta 5, 1 = hasta 10, 0 = sin alerta.
export const nivelAlerta = (n) => (n <= 1 ? 3 : n <= 5 ? 2 : n <= 10 ? 1 : 0)

// Fecha que queda n días hábiles después de d (n negativo: antes). Sirve para armar datos de ejemplo coherentes con la fecha de hoy.
export const masHabiles = (d, n) => { const x = new Date(d); x.setHours(0, 0, 0, 0); let k = 0; const s = n >= 0 ? 1 : -1; while (k !== n) { x.setDate(x.getDate() + s); if (esHabil(x)) k += s } return x }
