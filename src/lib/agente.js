import { getAgente } from './asist.js'
import { buscar } from './adjuntos.js'
import { corregirTodo } from './corregir.js'
export const RUTAS = { inicio: '/inicio', nuevo: '/nuevo', marca: '/marca', patente: '/patente', software: '/software', escrito: '/escrito', carrito: '/carrito', pago: '/pago', avisos: '/avisos', plazos: '/plazos', estudio: '/estudio' }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const esperar = async (p) => { for (let i = 0; i < 30; i++) { if (getAgente()?.pantalla === p) return true; await sleep(100) } return false }
const corta = (v) => { const s = typeof v === 'object' ? JSON.stringify(v) : String(v); return s.length > 40 ? s.slice(0, 37) + '…' : s }
// Resumen del estado de la pantalla para mandarlo al modelo.
export function snapshot() { const g = getAgente(); if (!g) return null
  return { pantalla: g.pantalla, paso: g.paso, pasos: g.pasos, campos: Object.entries(g.campos || {}).map(([k, c]) => ({ k, d: c.d, valores: c.valores, v: c.v === '' || c.v == null ? '' : typeof c.v === 'object' ? JSON.stringify(c.v).slice(0, 200) : String(c.v).slice(0, 200) })), archivos: Object.entries(g.archivos || {}).map(([k, c]) => ({ k, d: c.d, acepta: c.acepta || 'cualquiera', actual: c.v?.name || '' })), extra: g.extra || undefined } }
// Ejecuta las acciones que pidió el modelo. Nunca paga ni presenta: eso lo hace siempre la persona.
export async function ejecutar(acciones, nav) {
  const out = []
  for (const a of acciones || []) { const x = a.a || {}
    try {
      if (a.n === 'ir_a') { const ruta = RUTAS[x.destino]; if (!ruta) { out.push(`No conozco el destino "${x.destino}".`); continue }
        nav(ruta); if (['marca', 'patente', 'software', 'escrito'].includes(x.destino)) await esperar(x.destino); else await sleep(200); out.push(`Abrí ${x.destino}.`) }
      else if (a.n === 'completar_campos') { const g = getAgente(); if (!g) { out.push('No hay un formulario abierto para completar.'); continue }
        const ok = [], no = []
        for (const [k, v] of Object.entries(x.campos || {})) { const c = g.campos[k]; if (!c) { no.push(k); continue }
          if (c.valores && !c.valores.includes(v)) { no.push(`${k} (valores: ${c.valores.join('/')})`); continue }
          c.set(v); ok.push(c.valores?.[0] === true ? 'Titular con tus datos de ID Uruguay' : `${c.d.split(' (')[0]}: ${corta(v)}`) }
        if (ok.length) out.push('Completé ' + ok.join(' · ') + '.'); if (no.length) out.push('No pude completar: ' + no.join(', ') + '.') }
      else if (a.n === 'cambiar_paso') { const g = getAgente(); if (!g?.irPaso) { out.push('No hay pasos para navegar acá.'); continue }
        const r = g.irPaso(x.paso); out.push(r || `Fui al paso "${x.paso}".`); await sleep(120) }
      else if (a.n === 'adjuntar_archivo') { const g = getAgente(); const c = g?.archivos?.[x.campo]; if (!c) { out.push(`No hay un campo de archivo "${x.campo}" en la pantalla abierta.`); continue }
        const ad = buscar(x.archivo); if (!ad) { out.push(`No encontré el archivo "${x.archivo}" entre los adjuntos del chat.`); continue }
        const r = await corregirTodo(ad.file, c.acepta); if (r.errores.length) { out.push(`No lo cargué en ${c.d}: ${r.errores.join(' ')}`); continue }
        if (r.ocr) { out.push(`No lo cargué en ${c.d}: ${r.avisos.join(' ')}`); continue }
        c.set({ name: r.archivo.name, size: r.archivo.size, type: r.archivo.type, cambios: r.cambios, prev: r.prev.slice(0, 2) }); out.push(`Cargué ${r.archivo.name} en ${c.d}.` + (r.cambios.length ? ` Lo corregí: ${r.cambios.join('; ')}.` : '')) }
      else if (a.n === 'agregar_clase') { const g = getAgente(); if (!g?.clase) { out.push('Para agregar clases abrí primero una solicitud de marca.'); continue } out.push(g.clase(x)) }
    } catch (e) { out.push('Falló una acción: ' + e.message) } }
  return out }
