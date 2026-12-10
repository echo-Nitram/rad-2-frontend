import React, { createContext, useContext, useEffect, useState } from 'react'
import { ENLACES } from '../data/enlaces.js'
import { DESC_DEF } from '../data/tasas.js'
const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
export function useLocal(key, initial) {
  const [v, setV] = useState(() => read(key, initial))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }, [key, v])
  return [v, setV]
}
export const DRAFT_DIAS = 7
// Datos de prueba: expedientes, carrito, avisos, borradores, titulares guardados, estudios y archivos. No toca el perfil, el idioma ni la configuración de administración.
const DATOS_VER = '2026-12-08'
export function reiniciarDatosPrueba() {
  try { const ks = []; for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); ks.forEach((k) => { if (/^(cart2|exps3|seq|avisos|audit|incidentes_v1|estudios_v3|notas_asist|ctx|asist_open|seq_esc)$/.test(k) || /^(draft:|titulares:)/.test(k)) localStorage.removeItem(k) }); localStorage.setItem('datos_ver', DATOS_VER) } catch {}
  try { sessionStorage.clear() } catch {}
  try { indexedDB.deleteDatabase('rad_archivos') } catch {} }
try { if (localStorage.getItem('datos_ver') !== DATOS_VER) reiniciarDatosPrueba() } catch {}
// Sistemas integrados que monitorea administración. crit = qué se ve afectado si no funciona.
export const SIS_DEF = [
  { id: 'pasarela', n: 'Pasarela de pagos de Antel', crit: 'No se puede pagar ni presentar.', estado: 'Operativo', desde: null, nota: '', publicar: true },
  { id: 'ipas', n: 'IPAS (sistema de expedientes)', crit: 'Las presentaciones quedan en cola y se procesan al restablecerse.', estado: 'Operativo', desde: null, nota: '', publicar: true },
  { id: 'idu', n: 'ID Uruguay (ingreso)', crit: 'Nadie puede ingresar con ID Uruguay.', estado: 'Operativo', desde: null, nota: '', publicar: true },
  { id: 'spo', n: 'SPO (tasas y valor de la U.I.)', crit: 'Se usan las últimas tasas y U.I. cargadas.', estado: 'Operativo', desde: null, nota: '', publicar: false },
  { id: 'ia', n: 'Asistente con IA', crit: 'El asistente responde con reglas simples.', estado: 'Operativo', desde: null, nota: '', publicar: false },
  { id: 'correo', n: 'Correo de avisos', crit: 'Los avisos no se envían por correo; siguen en la bandeja.', estado: 'Operativo', desde: null, nota: '', publicar: false },
]
export const NIZA_DEF = { version: 'Niza 13.ª edición, versión 2026 (NCL 13-2026)', fuente: 'IPAS' }
export const loadDraft = (k) => {
  const d = read('draft:' + k, null)
  if (!d) return null
  if (Date.now() - d.savedAt > DRAFT_DIAS * 86400000) { localStorage.removeItem('draft:' + k); return null }
  return d
}
export const saveDraft = (k, data, step) => { try { localStorage.setItem('draft:' + k, JSON.stringify({ data, step, savedAt: Date.now() })) } catch {} }
export const clearDraft = (k) => { try { localStorage.removeItem('draft:' + k) } catch {} }
const Ctx = createContext(null)
export const YO = { nombre: 'Ana Pérez', doc: '1.234.567-8', email: 'ana.perez@example.com' }
export const PERMS = [['preparar', 'Preparar'], ['pagar', 'Pagar'], ['presentar', 'Presentar'], ['notificarse', 'Notificarse'], ['admin', 'Administrar usuarios']]
export const PLANTILLAS = {
  Responsable: { preparar: 1, pagar: 1, presentar: 1, notificarse: 1, admin: 1 },
  Gestor: { preparar: 1, presentar: 1, notificarse: 1 },
  Asistente: { preparar: 1, notificarse: 1 },
  Contador: { pagar: 1 },
}
const SEED = [
  { id: 'e1', nombre: 'Estudio Ejemplo', rut: '210000000018', agente: '0000', estado: 'Aprobado', solicitante: YO.doc, datos: { domUy: 'Rincón 400, Montevideo', dir: 'Rincón 400', loc: 'Montevideo', depto: 'Montevideo', cp: '11000', tel: '2915 0000', email: 'estudio.ejemplo@example.com', poderes: [] }, miembros: [
    { doc: YO.doc, nombre: 'Ana Pérez', perms: PLANTILLAS.Responsable, estado: 'Activo' },
    { doc: '2.345.678-9', nombre: 'Luis Gómez', perms: PLANTILLAS.Asistente, estado: 'Activo' },
    { doc: '4.567.890-1', nombre: 'Carla Sosa', perms: PLANTILLAS.Asistente, estado: 'Activo', responsable: YO.doc }] },
  { id: 'e2', nombre: 'Estudio Norte', rut: '210000000019', agente: '0001', estado: 'Aprobado', solicitante: '3.456.789-0', datos: { domUy: 'Rambla 25 de Agosto 200, Montevideo', dir: 'Rambla 25 de Agosto 200', loc: 'Montevideo', depto: 'Montevideo', cp: '11000', tel: '2916 0001', email: 'estudio.norte@example.com', poderes: [] }, miembros: [
    { doc: '3.456.789-0', nombre: 'Marta Díaz', perms: PLANTILLAS.Responsable, estado: 'Activo' },
    { doc: YO.doc, nombre: 'Ana Pérez', perms: PLANTILLAS.Asistente, estado: 'Activo' }] },
]
// Agentes de la propiedad industrial: los habilita la DNPI (trámite administrativo); acá los carga el administrador, por persona (documento). Un estudio puede tener varios.
export const dig = (x) => String(x || '').replace(/\D/g, '')
export const AGENTES_DEF = [
  { doc: YO.doc, nombre: 'Ana Pérez', num: '0000', estado: 'Activo', email: YO.email, tel: '', dir: 'Rincón 400, Montevideo' },
  { doc: '2.345.678-9', nombre: 'Luis Gómez', num: '0002', estado: 'Activo', email: 'luis.gomez@example.com', tel: '', dir: 'Rincón 400, Montevideo' },
  { doc: '3.456.789-0', nombre: 'Marta Díaz', num: '0001', estado: 'Activo', email: 'marta.diaz@example.com', tel: '', dir: 'Rambla 25 de Agosto 200, Montevideo' },
]
const AVISOS = [
  { id: 'a1', ctx: 'e1', tag: 'Resolución', t: 'Resolución · 000002 · LUMEN', plazo: '9/12', estado: 'Sin abrir' },
  { id: 'a2', ctx: 'e1', tag: 'Vista de forma', t: 'Vista de forma · 000001 · AURORA', plazo: '8/12', estado: 'Sin abrir' },
  { id: 'a3', ctx: 'e1', tag: 'Título disponible', t: 'Título disponible · 000002 · LUMEN', plazo: '', estado: 'Notificada', por: 'Ana Pérez', fecha: '20/11/2026' },
  { id: 'a4', ctx: 'personal', tag: 'Requerimiento', t: 'Requerimiento · 000003 · Gestor de turnos', plazo: '15/12', estado: 'Sin abrir' },
]
const EJEMPLOS = [
  { n: '000001', t: 'AURORA', k: 'Marca mixta', e: 'Vista de forma', p: '8/12', ctx: 'e1', pago: 'Acreditado', f: '2026-11-12', hist: [{ f: '2026-11-12', x: 'Presentado' }, { f: '2026-11-13', x: 'Pago acreditado' }, { f: '2026-12-02', x: 'Estado: Vista de forma' }] },
  { n: '000002', t: 'LUMEN', k: 'Marca denominativa', e: 'Concedida', p: '18/01/27', ctx: 'e1', pago: 'Acreditado', f: '2026-03-10', hist: [{ f: '2026-03-10', x: 'Presentado' }, { f: '2026-03-11', x: 'Pago acreditado' }, { f: '2026-07-20', x: 'Estado: Concedida' }] },
  { n: '000003', t: 'Gestor de turnos', k: 'Software', e: 'En examen de forma', p: '—', ctx: 'personal', pago: 'Sin costo', f: '2026-10-05', hist: [{ f: '2026-10-05', x: 'Presentado' }, { f: '2026-10-08', x: 'Estado: En examen de forma' }] },
  { n: '000005', t: 'Sensor de humedad de suelo', k: 'Patente', e: 'En examen de forma', p: '—', ctx: 'e1', pago: 'Acreditado', f: '2026-11-20', hist: [{ f: '2026-11-20', x: 'Presentado' }, { f: '2026-11-21', x: 'Pago acreditado' }, { f: '2026-11-27', x: 'Estado: En examen de forma' }] },
  { n: '000006', t: 'Silla apilable', k: 'Diseño industrial', e: 'Presentado', p: '—', ctx: 'e1', pago: 'Acreditado', f: '2026-12-01', hist: [{ f: '2026-12-01', x: 'Presentado' }, { f: '2026-12-02', x: 'Pago acreditado' }] },
  { n: '000004', t: 'NAVEGA', k: 'Marca denominativa', e: 'Presentado', p: '—', ctx: 'e2', pago: 'Acreditado', f: '2026-11-28', hist: [{ f: '2026-11-28', x: 'Presentado' }, { f: '2026-11-29', x: 'Pago acreditado' }] },
]
export function Provider({ children }) {
  const [cart, setCart] = useLocal('cart2', [])
  const [exps, setExps] = useLocal('exps3', EJEMPLOS)
  const [seq, setSeq] = useLocal('seq', 593706); const [seqEsc, setSeqEsc] = useLocal('seq_esc', 27802)
  const [enlaces, setEnlaces] = useLocal('enlaces_v2', ENLACES)
  const [niza, setNiza] = useLocal('niza2', NIZA_DEF)
  const [descuentos, setDescuentos] = useLocal('descuentos_v3', DESC_DEF)
  const [sistemas, setSistemas] = useLocal('sistemas_v1', SIS_DEF)
  const [incidentes, setIncidentes] = useLocal('incidentes_v1', [])
  const cambiarSistema = (id, estado, nota, publicar) => { const s0 = sistemas.find((x) => x.id === id); if (!s0) return; const ahora = new Date().toISOString()
    const nuevo = { ...s0, estado, nota: nota ?? s0.nota, publicar: publicar ?? s0.publicar, desde: estado === 'Operativo' ? null : (s0.estado === 'Operativo' ? ahora : s0.desde) }
    setSistemas(sistemas.map((x) => (x.id === id ? nuevo : x)))
    if (estado !== s0.estado) { setIncidentes((l) => [{ t: ahora, id, n: s0.n, de: s0.estado, a: estado, nota: nuevo.nota }, ...l].slice(0, 60)); log(`Sistema ${s0.n}: ${s0.estado} → ${estado}${nuevo.nota ? ' · ' + nuevo.nota : ''}`) } }
  const caido = (id) => sistemas.find((x) => x.id === id)?.estado === 'Caído'
  const [avisos, setAvisos] = useLocal('avisos', AVISOS)
  const [agentes, setAgentes] = useLocal('agentes_v1', AGENTES_DEF)
  const [audit, setAudit] = useLocal('audit', [])
  const log = (accion) => setAudit((a) => [{ t: new Date().toISOString(), u: (() => { try { const r = JSON.parse(localStorage.getItem('adminRole')); const u = JSON.parse(localStorage.getItem('adminUser') || 'null'); return r ? (u ? `${u.nombre} (${u.doc}) · ${r}` : 'funcionario · ' + r) : 'funcionario' } catch { return 'funcionario' } })(), accion }, ...a].slice(0, 1000))
  const [estudios, setEstudios] = useLocal('estudios_v3', SEED)
  const [perfil, setPerfil] = useLocal('perfil_v1', { nombre: YO.nombre, doc: YO.doc, email: YO.email, tel: '', dir: '', pais: 'Uruguay', genero: '', foto: '' })
  const [ctx0, setCtx] = useLocal('ctx', 'personal')
  const misEstudios = estudios.filter((e) => e.estado === 'Aprobado' && e.miembros.some((m) => m.doc === YO.doc && m.estado === 'Activo'))
  const ctx = ctx0 === 'personal' || misEstudios.some((e) => e.id === ctx0) ? ctx0 : 'personal'
  const ctxEstudio = estudios.find((e) => e.id === ctx)
  const perm = (k) => ctx === 'personal' || !!ctxEstudio?.miembros.find((m) => m.doc === YO.doc)?.perms[k]
  const addToCart = (item) => setCart((c) => [...c, { ...item, ctx, id: Date.now() + Math.random() }])
  const removeFromCart = (id) => setCart((c) => c.filter((x) => x.id !== id))
  const present = (items) => { const hoyISO = new Date().toISOString().slice(0, 10); // presenta y devuelve los números asignados, uno por trámite, separados por guion
    const nums = items.map((_, k) => String(seq + k)); setSeq(seq + items.length); const nEsc = items.filter((i) => i.tipo === 'Escrito').length; let ce = seqEsc; setSeqEsc(seqEsc + nEsc)
    setExps((e) => [...items.map((i, k) => ({ n: nums[k], t: i.nombre || i.t, k: i.tipo, e: 'Presentado', p: '—', ctx, pago: i.lineas?.some((l) => l.ui > 0) ? 'Acreditado' : 'Sin costo', personas: i.personas, titulo: i.t, lineas: (i.lineas || []).map((l) => ({ label: l.label, ui: l.ui })), datos: i.datos, sol: i.sol, ref: i.ref, repRef: i.repRef, descRev: i.descs ? Object.entries(i.descs).filter(([, v]) => ['Vigente', 'Declarado'].includes(v?.estado)).map(([id, v]) => { const r = descuentos.find((d) => d.id === id); return { id, nombre: r?.nombre || id, pct: r?.pct, adjunto: v.adjunto || '', doc: i.descDoc || '', estado: 'En revisión' } }) : undefined, nbr: i.tipo === 'Escrito' ? ce++ : undefined, f: hoyISO, hist: [{ f: hoyISO, x: 'Presentado' }, ...(i.lineas?.some((l) => l.ui > 0) ? [{ f: hoyISO, x: 'Pago acreditado' }] : [])] })), ...e])
    return nums.join('-')
  }
  const quien = (n) => (n === YO.nombre ? (perfil.nombre || n) : n); const miDoc = perfil.doc || YO.doc
  const agenteDe = (doc) => (dig(doc) ? agentes.find((a) => dig(a.doc) === dig(doc) && a.estado === 'Activo') : undefined); const agentePorNum = (n) => (String(n || '').trim() ? agentes.find((a) => String(a.num).trim() === String(n).trim() && a.estado === 'Activo') : undefined); const miAgente = agenteDe(miDoc)
  return <Ctx.Provider value={{ agentes, setAgentes, agenteDe, agentePorNum, miAgente, quien, miDoc, perfil, setPerfil, estudios, setEstudios, ctx, setCtx, misEstudios, ctxEstudio, perm, cart: cart.filter((x) => x.ctx === ctx), addToCart, removeFromCart, clearCart: () => setCart([]), allExps: exps, setAllExps: setExps, exps: exps.filter((x) => (x.ctx || 'e1') === ctx), present, enlaces, setEnlaces, audit, log, niza, setNiza, descuentos, setDescuentos, sistemas, incidentes, cambiarSistema, caido, avisos: avisos.filter((a) => a.ctx === ctx), allAvisos: avisos, setAvisos }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
