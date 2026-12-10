// Modelo único de la solicitud presentada: lo usan la ficha del expediente y el PDF, para que los dos muestren lo mismo y en el mismo orden.
// sol = { doc, sub, secciones: [...], logo, figuras, adjuntos }
// sección: { t, filas:[[k,v]] } | { t, personas:[{ t?, filas }] } | { t, cols, rows } | { t, texto }
import { NIZA, descripcion } from '../data/niza.js'
import { venceEl } from '../components/PoderCampos.jsx'
const GEN = { F: 'Femenino', M: 'Masculino', X: 'No binario u otro', NR: 'Prefiere no decir' }
const lleno = (v) => v !== undefined && v !== null && String(v).trim() !== '' && v !== false
const filas = (l) => l.filter(([, v]) => lleno(v))
const fechaES = (iso) => { if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || ''; const [y, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${y}` }
const tipoP = (t) => (t === 'juridica' ? 'Persona jurídica' : 'Persona física')
const persona = (p) => ({ filas: filas([['Nombre', p.nombre], ['Documento', p.doc], ['Tipo de persona', p.tipoPersona ? tipoP(p.tipoPersona) : ''], ['Género', p.tipoPersona === 'juridica' ? '' : GEN[p.genero] || p.genero], ['Nacionalidad', p.nac], ['Domicilio', p.dir], ['Localidad', p.loc], ['Departamento o estado', p.depto], ['Código postal', p.cp], ['País de residencia', p.pais], ['Teléfono/FAX', p.tel], ['Correo electrónico', p.email]]) })
const adj = (rot, m, unir = true, extra = {}) => (m && m.name ? { rot, id: m.id || null, name: m.name, size: m.size || 0, type: m.type || '', unir, ...extra } : null)
const lista = (a) => a.filter(Boolean)
// Representante con los mismos datos del formulario oficial; sin número de agente se aclara.
const repFilas = (r) => (!r || r.propio ? [['Actúa', 'El propio titular']] : filas([['Nombre', r.nombre], ['Código de agente', r.cod || 'Sin número de agente'], ['Presenta (personal del estudio)', r.presenta], ['Nacionalidad', r.nac], ['Domicilio', r.dir], ['País de residencia', r.pais], ['Código postal', r.cp], ['Teléfono/FAX', r.tel], ['Correo electrónico', r.email], ['Localidad', r.loc], ['Departamento o estado', r.depto], ['Documento', r.doc]]))
const poderFilas = (p) => (p?.fecha ? [['Fecha del poder', fechaES(p.fecha)], ['Vigente hasta', fechaES(venceEl(p.fecha))], ['Firma y lugar verificados', p.firmaOk ? 'Sí' : 'No']] : [])

export function solMarca({ f, rep, tipoSigno = f.mixta ? 'Mixta' : 'Denominativa' }) {
  const tits = [f, ...(f.cotitulares || [])].map((p) => persona({ nombre: p.titular, doc: p.doc, tipoPersona: p.tipoPersona, genero: p.genero, nac: p.nac, dir: p.dir, loc: p.loc, depto: p.depto, cp: p.cp, pais: p.pais, tel: p.tel, email: p.email }))
  tits.forEach((t, i) => { t.t = i === 0 ? 'Titular' : 'Titular ' + (i + 1) })
  return { doc: 'Solicitud de Registro de Marca', sub: 'Marca ' + tipoSigno.toLowerCase(), logo: f.mixta && f.logo ? { id: f.logo.id || null, name: f.logo.name, img: f.logo.prev?.[0] || null } : null,
    secciones: [
      { t: 'La marca', filas: filas([['Denominación', f.nombre || (f.mixta ? 'Sin denominación (signo figurativo)' : '')], ['Tipo de signo', tipoSigno === 'Mixta' ? 'Mixta (denominación y logo)' : tipoSigno === 'Figurativa' ? 'Figurativa (solo logo)' : 'Denominativa'], ['Colores reivindicados', f.mixta ? (String(f.colores) === '0' ? 'Blanco y negro o gris' : f.colores) : ''], ['Derechos sobre los términos', f.terminos], ['Traducción o transliteración', f.trad], ['Observaciones', f.obs]]) },
      { t: 'Titulares', personas: tits },
      { t: 'Representante', filas: [...repFilas(rep), ...filas([['Domicilio constituido en Uruguay', f.domUy]]), ...(rep && !rep.propio ? poderFilas(f.poder) : [])] },
      { t: 'Clases de Niza', cols: ['Clase', 'Productos y/o servicios a proteger'], rows: (f.clases || []).map((c) => [String(c.n), `${NIZA[c.n - 1]?.t ? NIZA[c.n - 1].t + ': ' : ''}${descripcion(c)}`]) },
      ...(lleno(f.prio) ? [{ t: 'Prioridad extranjera', texto: f.prio }] : []),
    ].filter((s) => !s.filas || s.filas.length), adjuntos: lista([adj('Carta poder o autorización', f.cartaPoder)]) } }

export function solPatente({ tipo, titulo, resumen, invs, sols, domUy, rep, poder, cesion, prio, rel, deposito, sec, dPdf, ctx, extra = {} }) {
  const nom = { invencion: 'Patente de invención', modelo: 'Modelo de utilidad', diseno: 'Diseño industrial' }[tipo]
  const tits = sols.map((p, i) => ({ t: sols.length > 1 ? 'Solicitante ' + (i + 1) : 'Solicitante', ...persona({ nombre: p.n, doc: p.doc, tipoPersona: p.tipo, genero: p.g, nac: p.nac, dir: p.dom, loc: p.loc, depto: p.estado, cp: p.cp, pais: p.pais, tel: p.tel, email: p.email }) }))
  const relTxt = { divisional: 'Divisional', conversion: 'Conversión', pct: 'Fase nacional PCT' }
  return { doc: 'Solicitud de Registro de Patente', sub: nom, figuras: [], secciones: [
    { t: tipo === 'diseno' ? 'El diseño' : 'La invención', filas: filas([['Tipo de solicitud', nom], ['Título', titulo], ['Material biológico depositado', deposito ? 'Sí' : ''], ['Cesión de derechos', cesion ? 'Corresponde (el solicitante no es el inventor)' : '']]) },
    ...(tipo !== 'diseno' && lleno(resumen) ? [{ t: 'Resumen', texto: resumen }] : []),
    { t: 'Solicitantes', personas: tits },
    { t: tipo === 'diseno' ? 'Autores o creadores' : 'Inventores', cols: ['Nombre', 'Nacionalidad', 'País de residencia', 'Género'], rows: invs.map((v) => [v.n, v.nac || '—', v.pais || '—', GEN[v.g] || v.g || '—']) },
    { t: 'Representante', filas: [...repFilas(rep), ...filas([['Domicilio constituido en Uruguay', domUy]]), ...(rep && !rep.propio ? poderFilas(poder) : [])] },
    ...(prio?.usa ? [{ t: 'Prioridades', cols: ['Fecha', 'País u oficina', 'Número', 'Código DAS'], rows: [[fechaES(prio.fecha), prio.pais, prio.num, prio.das || '—']] }] : []),
    ...(rel && rel.modo !== 'ninguna' ? [{ t: 'Relación con otra solicitud', filas: filas([['Tipo', relTxt[rel.modo]], ['Número', rel.num], ['Fecha', fechaES(rel.fecha)], ['Fecha de prioridad más antigua', fechaES(rel.prio)]]) }] : []),
    ...(sec?.usa && sec.f ? [{ t: 'Listado de secuencias (ST.26)', filas: filas([['Archivo XML', sec.f.name], ['Secuencias', sec.r?.info?.n || '']]) }] : []),
  ], adjuntos: lista([adj('Carta poder o autorización', poder?.archivo), adj('Documento de la solicitud', dPdf), sec?.usa && sec.f ? adj('Listado de secuencias ST.26', { id: sec.id, name: sec.f.name, size: sec.f.size, type: 'text/xml' }, false) : null]), ...extra } }

export function solSoftware({ titulo, ver, res, autores, tit, titTipo, titG, aP, aA, entrega }) {
  return { doc: 'Solicitud de Registro de Software', sub: 'Programa de ordenador', secciones: [
    { t: 'La obra', filas: filas([['Título', titulo], ['Versión', ver], ['Clasificación', 'Programa de ordenador'], ['Archivo de la obra', aP ? `${aP.name} (${Math.max(1, Math.round(aP.size / 1024))} KB)` : ''], ['Huella SHA-256', aP?.sha256], ['Ejemplares', entrega ? 'Se entregan dos ejemplares (Circular 1/2025)' : '']]) },
    { t: 'Resumen', texto: res },
    { t: 'Titular', personas: [persona({ nombre: tit, tipoPersona: titTipo, genero: titG })] },
    { t: 'Autores', cols: ['Nombre', 'Documento', 'Género'], rows: autores.map((a) => [a.n, a.d, GEN[a.g] || a.g || '—']) },
  ], adjuntos: lista([adj('Documento adicional', aA), aP ? adj('Obra', aP, false, { sha256: aP.sha256 }) : null]) } }

// Expedientes presentados antes de guardar la solicitud completa: se arma lo que haya.
export function solLegacy(x) {
  const d = x.datos || {}; const cl = Array.isArray(d.clases) ? d.clases : []
  const tipoDoc = x.k === 'Software' ? 'Solicitud de Registro de Software' : /^Marca/.test(x.k || '') ? 'Solicitud de Registro de Marca' : x.k === 'Escrito' || !x.k ? 'Presentación' : 'Solicitud de Registro de Patente'
  return { doc: tipoDoc, sub: x.k, legacy: true, secciones: [
    { t: 'Datos presentados', filas: filas([['Denominación o título', d.denominacion || x.titulo || x.t], ['Titular', d.titular], ['Versión', d.version], ['Autores', Array.isArray(d.autores) ? d.autores.join(', ') : ''], ['Colores', d.colores], ['Traducción', d.trad], ['Términos', d.terminos], ['Domicilio en Uruguay', typeof d.domicilioUy === 'string' ? d.domicilioUy : ''], ['Prioridad', d.prioridad ? [d.prioridad.pais, d.prioridad.num, fechaES(d.prioridad.fecha)].filter(Boolean).join(' · ') : '']]) },
    ...(cl.length ? [{ t: 'Clases de Niza', cols: ['Clase', 'Productos y/o servicios a proteger'], rows: cl.map((c) => (typeof c === 'object' ? [String(c.n), descripcion(c)] : [String(c), ''])) }] : []),
  ].filter((s) => !s.filas || s.filas.length), adjuntos: [] } }

const svg = (s) => 'data:image/svg+xml;utf8,' + encodeURIComponent(s)
const LOGO_AURORA = svg('<svg xmlns="http://www.w3.org/2000/svg" width="360" height="240" viewBox="0 0 360 240"><rect width="360" height="240" fill="#fff"/><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#e11d48"/></linearGradient></defs><path d="M80 150a100 100 0 0 1 200 0z" fill="url(#g)"/><rect x="60" y="150" width="240" height="8" rx="4" fill="#0b4a8f"/><text x="180" y="205" text-anchor="middle" font-family="Arial,sans-serif" font-size="38" font-weight="700" letter-spacing="6" fill="#0f1b2d">AURORA</text></svg>')
const personaSeed = (nombre, doc, dir, extra = {}) => ({ nombre, doc, tipoPersona: 'juridica', dir, pais: 'Uruguay', nac: 'Uruguay', loc: 'Montevideo', depto: 'Montevideo', cp: '11300', email: 'contacto@example.com', ...extra })
const clasesSeed = (n, txt) => ({ t: 'Clases de Niza', cols: ['Clase', 'Productos y/o servicios a proteger'], rows: [[String(n), `${NIZA[n - 1].t}: ${txt}`]] })
const REPS = { 'Estudio Ejemplo': { nombre: 'Ana Pérez', cod: '0000', nac: 'Uruguaya', dir: 'Rincón 400', loc: 'Montevideo', depto: 'Montevideo', cp: '11000', pais: 'Uruguay', tel: '2915 0000', email: 'ana.perez@example.com', doc: '1.234.567-8' }, 'Estudio Norte': { nombre: 'Marta Díaz', cod: '0001', nac: 'Uruguaya', dir: 'Rambla 25 de Agosto 200', loc: 'Montevideo', depto: 'Montevideo', cp: '11000', pais: 'Uruguay', tel: '2916 0001', email: 'marta.diaz@example.com', doc: '3.456.789-0' } }
const repEstudio = (e) => ({ t: 'Representante', filas: [...repFilas(REPS[e]), ...filas([['Domicilio constituido en Uruguay', 'Rincón 400, Montevideo']])] })
export const SOL_EJEMPLOS = {
  '000001': { doc: 'Solicitud de Registro de Marca', sub: 'Marca mixta', logo: { id: null, name: 'aurora-logo.svg', img: LOGO_AURORA }, secciones: [
    { t: 'La marca', filas: filas([['Denominación', 'AURORA'], ['Tipo de signo', 'Mixta (denominación y logo)'], ['Colores reivindicados', 'Amarillo, rojo, azul y negro'], ['Derechos sobre los términos', 'TODOS']]) },
    { t: 'Titulares', personas: [{ t: 'Titular', ...persona(personaSeed('Aurora Textiles S.A.', '21 345678 0012', 'Av. Italia 3456')) }] }, repEstudio('Estudio Ejemplo'), clasesSeed(25, 'Prendas de vestir, calzado y artículos de sombrerería.')], adjuntos: [] },
  '000002': { doc: 'Solicitud de Registro de Marca', sub: 'Marca denominativa', secciones: [
    { t: 'La marca', filas: filas([['Denominación', 'LUMEN'], ['Tipo de signo', 'Denominativa'], ['Derechos sobre los términos', 'TODOS']]) },
    { t: 'Titulares', personas: [{ t: 'Titular', ...persona(personaSeed('Lumen Iluminación Ltda.', '21 456789 0019', 'Bulevar Artigas 1200')) }] }, repEstudio('Estudio Ejemplo'), clasesSeed(11, 'Aparatos de alumbrado, lámparas y luminarias.')], adjuntos: [] },
  '000003': { doc: 'Solicitud de Registro de Software', sub: 'Programa de ordenador', secciones: [
    { t: 'La obra', filas: filas([['Título', 'Gestor de turnos'], ['Versión', '1.0'], ['Clasificación', 'Programa de ordenador']]) }, { t: 'Resumen', texto: 'Aplicación web para reservar y administrar turnos de atención en consultorios y comercios.' },
    { t: 'Titular', personas: [{ filas: filas([['Nombre', 'Ana Pérez'], ['Documento', '1.234.567-8'], ['Tipo de persona', 'Persona física']]) }] }, { t: 'Autores', cols: ['Nombre', 'Documento', 'Género'], rows: [['Ana Pérez', '1.234.567-8', 'Prefiere no decir']] }], adjuntos: [] },
  '000005': { doc: 'Solicitud de Registro de Patente', sub: 'Patente de invención', secciones: [
    { t: 'La invención', filas: filas([['Tipo de solicitud', 'Patente de invención'], ['Título', 'Sensor de humedad de suelo']]) }, { t: 'Resumen', texto: 'Dispositivo que mide la humedad del suelo mediante dos electrodos y envía los datos por radio a una central de riego.' },
    { t: 'Solicitantes', personas: [{ t: 'Solicitante', ...persona({ nombre: 'Agro Sensores S.A.', doc: '21 678901 0014', tipoPersona: 'juridica', nac: 'Uruguay', dir: 'Camino Maldonado 5500, Montevideo' }) }] },
    { t: 'Inventores', cols: ['Nombre', 'Nacionalidad', 'País de residencia', 'Género'], rows: [['Lucía Fernández', 'Uruguaya', 'Uruguay', 'Femenino'], ['Martín Silva', 'Uruguaya', 'Uruguay', 'Masculino']] }, repEstudio('Estudio Ejemplo'),
    { t: 'Prioridades', cols: ['Fecha', 'País u oficina', 'Número', 'Código DAS'], rows: [['10/06/2026', 'Uruguay', 'P-2026-0415', '—']] }], adjuntos: [] },
  '000006': { doc: 'Solicitud de Registro de Patente', sub: 'Diseño industrial', secciones: [
    { t: 'El diseño', filas: filas([['Tipo de solicitud', 'Diseño industrial'], ['Título', 'Silla apilable']]) },
    { t: 'Solicitantes', personas: [{ t: 'Solicitante', ...persona({ nombre: 'Muebles del Plata Ltda.', doc: '21 789012 0017', tipoPersona: 'juridica', nac: 'Uruguay', dir: 'Ruta 8 km 20, Canelones' }) }] },
    { t: 'Autores o creadores', cols: ['Nombre', 'Nacionalidad', 'País de residencia', 'Género'], rows: [['Sofía Acosta', 'Uruguaya', 'Uruguay', 'Femenino']] }, repEstudio('Estudio Ejemplo')], adjuntos: [] },
  '000004': { doc: 'Solicitud de Registro de Marca', sub: 'Marca denominativa', secciones: [
    { t: 'La marca', filas: filas([['Denominación', 'NAVEGA'], ['Tipo de signo', 'Denominativa'], ['Derechos sobre los términos', 'TODOS']]) },
    { t: 'Titulares', personas: [{ t: 'Titular', ...persona(personaSeed('Navega Servicios S.R.L.', '21 567890 0011', 'Rambla 25 de Agosto 100')) }] }, repEstudio('Estudio Norte'), clasesSeed(39, 'Transporte, embalaje y almacenamiento de mercancías; organización de viajes.')], adjuntos: [] },
}
// Cambia el agente que figura como representante en una solicitud ya presentada (nombre, código y documento).
export const reasignarRep = (sol, r) => (!sol?.secciones ? sol : { ...sol, secciones: sol.secciones.map((s) => (s.t !== 'Representante' ? s : { ...s, filas: s.filas.map(([k, v]) => (k === 'Nombre' ? [k, r.nombre] : k === 'Código de agente' ? [k, r.cod || 'Sin número de agente'] : k === 'Documento' ? [k, r.doc] : [k, v])) })) })
export const solDe = (x) => x.sol || SOL_EJEMPLOS[x.n] || solLegacy(x)
