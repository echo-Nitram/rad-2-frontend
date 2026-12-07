// Utilidades de fechas para plazos (los plazos reales los informa IPAS).
export const fechaDe = (dm) => { const m = /^(\d{1,2})\/(\d{1,2})/.exec(dm || ''); if (!m) return null; const h = new Date(); h.setHours(0, 0, 0, 0); const d = new Date(h.getFullYear(), +m[2] - 1, +m[1]); if (d < h && h - d > 30 * 864e5) d.setFullYear(d.getFullYear() + 1); return d }
export const hoy0 = () => { const h = new Date(); h.setHours(0, 0, 0, 0); return h }
export const diasHasta = (d) => Math.round((d - hoy0()) / 864e5)
export const fmtFecha = (iso) => { const d = new Date(iso + 'T00:00:00'); return isNaN(d) ? iso : d.toLocaleDateString('es-UY') }
// El número de expediente va en el título del aviso: "Resolución · 000002 · LUMEN".
export const expDeAviso = (t) => (String(t || '').split(' · ')[1] || '').trim()
export const cuandoTxt = (dias) => (dias < 0 ? `venció hace ${-dias} día(s)` : dias === 0 ? 'vence hoy' : `faltan ${dias} día(s)`)
