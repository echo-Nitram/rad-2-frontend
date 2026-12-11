// Datos de ejemplo de la maqueta, armados a partir de los patrones reales de IPAS y del RAD actual (solo tipos, estados, plazos y proporciones).
// TODAS las personas, empresas, documentos y domicilios son inventados. Las fechas se calculan respecto de hoy para que los plazos siempre queden coherentes.
// Plazos tomados de la configuración de IPAS: vista de defectos formales 10 días hábiles; vista Art. 3 Falta CA y Pago 30 días hábiles; vista de forma de patentes,
// vista Art. 3 Reg. y traslado de oposiciones 30 días corridos; vista de examen de fondo 10/20/30/45/60/90 días corridos; vista por descuento o exoneración 10 días corridos.
import { masHabiles } from './fechas.js'

export const PLANTILLAS = {
  Responsable: { preparar: 1, pagar: 1, presentar: 1, notificarse: 1, admin: 1 },
  Gestor: { preparar: 1, presentar: 1, notificarse: 1 },
  Asistente: { preparar: 1, notificarse: 1 },
  Contador: { pagar: 1 },
}

const hoy = new Date(); hoy.setHours(0, 0, 0, 0)
const dia = (n) => { const d = new Date(hoy); d.setDate(d.getDate() + n); return d }
const hab = (n) => masHabiles(hoy, n)
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const dm = (d) => `${d.getDate()}/${d.getMonth() + 1}`
const dmy = (d) => `${dm(d)}/${String(d.getFullYear()).slice(2)}`
const es = (d) => d.toLocaleDateString('es-UY')
const ant = (n) => iso(dia(-n))

// ---- Personas de ejemplo: cada una representa una situación distinta ----
export const PERSONAS = [
  { id: 'ana', nombre: 'Ana Pérez', doc: '1.234.567-8', email: 'ana.perez@example.com', rol: 'Agente y responsable de estudio', sit: 'Agente Nº 0000. Responsable del Estudio Ejemplo (permisos completos) y asistente en Estudio Norte. Tiene además un trámite personal.', perfil: { dir: 'Rincón 400, Montevideo', pais: 'Uruguay' } },
  { id: 'luis', nombre: 'Luis Gómez', doc: '2.345.678-9', email: 'luis.gomez@example.com', rol: 'Agente con rol de asistente', sit: 'Agente Nº 0002, pero en el Estudio Ejemplo solo puede preparar y notificarse: no paga ni presenta.', perfil: { dir: 'Rincón 400, Montevideo', pais: 'Uruguay' } },
  { id: 'marta', nombre: 'Marta Díaz', doc: '3.456.789-0', email: 'marta.diaz@example.com', rol: 'Responsable de otro estudio', sit: 'Agente Nº 0001. Responsable del Estudio Norte, que representa a un cliente extranjero y tiene una oposición con plazo cerca.', perfil: { dir: 'Rambla 25 de Agosto 200, Montevideo', pais: 'Uruguay' } },
  { id: 'carla', nombre: 'Carla Sosa', doc: '4.567.890-1', email: 'carla.sosa@example.com', rol: 'Asistente sin número de agente', sit: 'Asistente del Estudio Ejemplo con responsable asignada (Ana). No es agente: prepara y se notifica. Tiene una marca personal.', perfil: { dir: 'Av. Brasil 2100, Montevideo', pais: 'Uruguay' } },
  { id: 'valentina', nombre: 'Valentina Rey', doc: '5.678.901-2', email: 'valentina.rey@example.com', rol: 'Contadora del estudio', sit: 'Solo tiene el permiso Pagar en el Estudio Ejemplo: no puede abrir notificaciones (aviso bloqueado).', perfil: { dir: 'Colonia 1000, Montevideo', pais: 'Uruguay' } },
  { id: 'diego', nombre: 'Diego Rocha', doc: '4.321.098-7', email: 'diego.rocha@example.com', rol: 'Inventor independiente', sit: 'Persona física sin agente ni estudio. Patentes y modelo de utilidad con descuento de inventor (90%) y una vista cuyo plazo ya venció sin abrir.', perfil: { dir: 'Ruta 5 km 60, Canelones', pais: 'Uruguay' } },
  { id: 'pablo', nombre: 'Pablo Ferreira', doc: '3.210.987-6', email: 'pablo.ferreira@example.com', rol: 'Agente independiente', sit: 'Agente Nº 0014 sin estudio: presenta marcas de clientes con carta poder. Tiene una vista que vence hoy y una marca tenida por desistida.', perfil: { dir: 'Bulevar Artigas 800, Montevideo', pais: 'Uruguay' } },
  { id: 'emily', nombre: 'Emily Carter', doc: 'US-X1234567', email: 'emily.carter@example.com', rol: 'Titular extranjera', sit: 'Vive en Estados Unidos (documento: pasaporte). Actúa por medio de un agente del Estudio Norte y tiene una vista Art. 3 por falta de carta poder y pago.', perfil: { dir: '245 Harbor St, Portland, Maine', pais: 'Estados Unidos' } },
  { id: 'hugo', nombre: 'Hugo Benítez', doc: '2.987.654-3', email: 'hugo.benitez@example.com', rol: 'Pyme con altas de estudio en trámite', sit: 'Pidió dos estudios (uno pendiente y uno rechazado). Su marca con descuento Pyme tiene una diferencia de tasa a abonar con vista abierta.', perfil: { dir: 'Millán 3300, Montevideo', pais: 'Uruguay' } },
].map((p) => ({ tel: '', genero: '', foto: '', ...p, perfil: { nombre: p.nombre, doc: p.doc, email: p.email, tel: '', genero: '', foto: '', ...p.perfil } }))

export const personaActual = () => { let id = null; try { id = localStorage.getItem('persona_v1') } catch {} return PERSONAS.find((p) => p.id === id) || PERSONAS[0] }
// Cambia el usuario de ejemplo: deja listo el perfil y borra lo que es de la sesión anterior (carrito, borradores, titulares guardados).
export function cambiarPersona(id) {
  const p = PERSONAS.find((x) => x.id === id); if (!p) return
  try {
    localStorage.setItem('persona_v1', id); localStorage.setItem('perfil_v1', JSON.stringify(p.perfil)); localStorage.setItem('ctx', JSON.stringify('personal')); localStorage.removeItem('cart2')
    const ks = []; for (let i = 0; i < localStorage.length; i++) ks.push(localStorage.key(i)); ks.forEach((k) => { if (/^(draft:|titulares:)/.test(k)) localStorage.removeItem(k) })
    sessionStorage.clear()
  } catch {}
}

// ---- Agentes habilitados por la DNPI ----
export const AGENTES_EJ = [
  { doc: '1.234.567-8', nombre: 'Ana Pérez', num: '0000', estado: 'Activo', email: 'ana.perez@example.com', tel: '', dir: 'Rincón 400, Montevideo' },
  { doc: '2.345.678-9', nombre: 'Luis Gómez', num: '0002', estado: 'Activo', email: 'luis.gomez@example.com', tel: '', dir: 'Rincón 400, Montevideo' },
  { doc: '3.456.789-0', nombre: 'Marta Díaz', num: '0001', estado: 'Activo', email: 'marta.diaz@example.com', tel: '', dir: 'Rambla 25 de Agosto 200, Montevideo' },
  { doc: '3.210.987-6', nombre: 'Pablo Ferreira', num: '0014', estado: 'Activo', email: 'pablo.ferreira@example.com', tel: '', dir: 'Bulevar Artigas 800, Montevideo' },
  { doc: '2.111.222-3', nombre: 'Inés Acosta', num: '0009', estado: 'Activo', email: 'ines.acosta@example.com', tel: '', dir: 'Rambla 25 de Agosto 200, Montevideo' },
  { doc: '1.555.666-7', nombre: 'Rodolfo Núñez', num: '0007', estado: 'Suspendido', email: 'rodolfo.nunez@example.com', tel: '', dir: 'Sarandí 450, Montevideo' },
]
const REP = {
  ana: { nombre: 'Ana Pérez', cod: '0000', doc: '1.234.567-8', dir: 'Rincón 400', cp: '11000', tel: '2915 0000', email: 'ana.perez@example.com', domUy: 'Rincón 400, Montevideo' },
  marta: { nombre: 'Marta Díaz', cod: '0001', doc: '3.456.789-0', dir: 'Rambla 25 de Agosto 200', cp: '11000', tel: '2916 0001', email: 'marta.diaz@example.com', domUy: 'Rambla 25 de Agosto 200, Montevideo' },
  pablo: { nombre: 'Pablo Ferreira', cod: '0014', doc: '3.210.987-6', dir: 'Bulevar Artigas 800', cp: '11300', tel: '2400 0014', email: 'pablo.ferreira@example.com', domUy: 'Bulevar Artigas 800, Montevideo' },
}

// ---- Estudios ----
const dEst = (dir, tel, email) => ({ domUy: dir + ', Montevideo', dir, loc: 'Montevideo', depto: 'Montevideo', cp: '11000', tel, email, poderes: [] })
export const ESTUDIOS_EJ = [
  { id: 'e1', nombre: 'Estudio Ejemplo', rut: '210000000018', agente: '0000', estado: 'Aprobado', solicitante: '1.234.567-8', datos: dEst('Rincón 400', '2915 0000', 'estudio.ejemplo@example.com'), miembros: [
    { doc: '1.234.567-8', nombre: 'Ana Pérez', perms: PLANTILLAS.Responsable, estado: 'Activo' },
    { doc: '2.345.678-9', nombre: 'Luis Gómez', perms: PLANTILLAS.Asistente, estado: 'Activo' },
    { doc: '4.567.890-1', nombre: 'Carla Sosa', perms: PLANTILLAS.Asistente, estado: 'Activo', responsable: '1.234.567-8' },
    { doc: '5.678.901-2', nombre: 'Valentina Rey', perms: PLANTILLAS.Contador, estado: 'Activo' }] },
  { id: 'e2', nombre: 'Estudio Norte', rut: '210000000019', agente: '0001', estado: 'Aprobado', solicitante: '3.456.789-0', datos: dEst('Rambla 25 de Agosto 200', '2916 0001', 'estudio.norte@example.com'), miembros: [
    { doc: '3.456.789-0', nombre: 'Marta Díaz', perms: PLANTILLAS.Responsable, estado: 'Activo' },
    { doc: '1.234.567-8', nombre: 'Ana Pérez', perms: PLANTILLAS.Asistente, estado: 'Activo' },
    { doc: '2.111.222-3', nombre: 'Inés Acosta', perms: PLANTILLAS.Gestor, estado: 'Activo' }] },
  { id: 'e3', nombre: 'Estudio Mirador', rut: '210000000020', estado: 'Pendiente', solicitante: '2.987.654-3', miembros: [{ doc: '2.987.654-3', nombre: 'Hugo Benítez', perms: PLANTILLAS.Responsable, estado: 'Activo' }] },
  { id: 'e4', nombre: 'Benítez Consultores', rut: '210000000021', estado: 'Rechazado', solicitante: '2.987.654-3', miembros: [{ doc: '2.987.654-3', nombre: 'Hugo Benítez', perms: PLANTILLAS.Responsable, estado: 'Activo' }] },
  { id: 'e5', nombre: 'Estudio Sur', rut: '210000000022', agente: '0007', estado: 'Suspendido', solicitante: '1.555.666-7', datos: dEst('Sarandí 450', '2915 0007', 'estudio.sur@example.com'), miembros: [{ doc: '1.555.666-7', nombre: 'Rodolfo Núñez', perms: PLANTILLAS.Responsable, estado: 'Activo' }] },
]

// ---- Modelos de solicitud de ejemplo (mismo formato que usa la ficha del expediente) ----
const fil = (l) => l.filter(([, v]) => v)
const per = (nombre, doc, o = {}) => ({ filas: fil([['Nombre', nombre], ['Documento', doc], ['Tipo de persona', o.fisica ? 'Persona física' : 'Persona jurídica'], ['Nacionalidad', o.nac || 'Uruguay'], ['Domicilio', o.dir], ['Localidad', o.loc || 'Montevideo'], ['Departamento o estado', o.depto || 'Montevideo'], ['País de residencia', o.pais || 'Uruguay']]) })
const secRep = (r, propio) => ({ t: 'Representante', filas: propio ? [['Actúa', 'El propio titular'], ...fil([['Domicilio constituido en Uruguay', propio]])] : [...fil([['Nombre', r.nombre], ['Código de agente', r.cod], ['Documento', r.doc], ['Nacionalidad', 'Uruguaya'], ['Domicilio', r.dir], ['Localidad', 'Montevideo'], ['Departamento o estado', 'Montevideo'], ['Código postal', r.cp], ['País de residencia', 'Uruguay'], ['Teléfono/FAX', r.tel], ['Correo electrónico', r.email]]), ['Domicilio constituido en Uruguay', r.domUy]] })
const solM = (den, signo, tit, rep, clase, propio) => ({ doc: 'Solicitud de Registro de Marca', sub: 'Marca ' + signo.toLowerCase(), secciones: [
  { t: 'La marca', filas: [['Denominación', den], ['Tipo de signo', signo === 'Mixta' ? 'Mixta (denominación y logo)' : 'Denominativa'], ['Derechos sobre los términos', 'TODOS']] },
  { t: 'Titulares', personas: [{ t: 'Titular', ...tit }] }, secRep(rep, propio), { t: 'Clases de Niza', cols: ['Clase', 'Productos y/o servicios a proteger'], rows: [[String(clase[0]), clase[1]]] }], adjuntos: [] })
const solP = (sub, titulo, resumen, sol, invs, rep, propio) => ({ doc: 'Solicitud de Registro de Patente', sub, secciones: [
  { t: sub === 'Diseño industrial' ? 'El diseño' : 'La invención', filas: [['Tipo de solicitud', sub], ['Título', titulo]] }, ...(resumen ? [{ t: 'Resumen', texto: resumen }] : []),
  { t: 'Solicitantes', personas: [{ t: 'Solicitante', ...sol }] }, { t: 'Inventores', cols: ['Nombre', 'Nacionalidad', 'País de residencia', 'Género'], rows: invs }, secRep(rep, propio)], adjuntos: [] })
const solS = (titulo, ver, resumen, tit, autores) => ({ doc: 'Solicitud de Registro de Software', sub: 'Programa de ordenador', secciones: [
  { t: 'La obra', filas: [['Título', titulo], ['Versión', ver], ['Clasificación', 'Programa de ordenador']] }, { t: 'Resumen', texto: resumen }, { t: 'Titular', personas: [tit] }, { t: 'Autores', cols: ['Nombre', 'Documento', 'Género'], rows: autores }], adjuntos: [] })

// ---- Expedientes ----
const X = (n, t, k, e, p, ctx, f, hist, o = {}) => ({ n, t, k, e, p, ctx, pago: 'Acreditado', f, hist, ...o })
const pres = (f) => [{ f, x: 'Presentado' }, { f, x: 'Pago acreditado' }]
const est = (f, e) => ({ f, x: 'Estado: ' + e })
const ANA = '1.234.567-8'
const D = { INV: { id: 'inventor', nombre: 'Inventor independiente (solo patentes)', pct: 90, adjunto: 'declaracion-inventor.pdf' }, PYME: { id: 'pyme', nombre: 'Pyme con certificado DINAPYME vigente', pct: 80, adjunto: 'constancia-pyme.pdf' } }
export const EXPS_EJ = [
  // Estudio Ejemplo (e1)
  X('000001', 'AURORA', 'Marca mixta', 'Vista de forma', dm(hab(2)), 'e1', ant(29), [...pres(ant(29)), est(iso(hab(-8)), 'Vista de forma')]),
  X('000002', 'LUMEN', 'Marca denominativa', 'Concedida', dmy(dia(45)), 'e1', ant(276), [...pres(ant(276)), est(ant(144), 'Concedida')]),
  X('593695', 'TERRA VIVA', 'Marca mixta', 'Esperando plazo de presentación de oposiciones', dm(dia(18)), 'e1', ant(95), [...pres(ant(95)), est(ant(40), 'En examen de fondo (antecedentes)'), est(ant(12), 'Esperando plazo de presentación de oposiciones')],
    { sol: solM('TERRA VIVA', 'Mixta', per('Terra Viva Orgánicos S.A.', '21 234567 0013', { dir: 'Camino Carrasco 2300' }), REP.ana, [31, 'Productos agrícolas, hortícolas y forestales en estado bruto, frescos.']) }),
  X('593696', 'CAFÉ DEL PUERTO', 'Marca denominativa', 'Esperando respuesta a vista Art. 3', dm(dia(18)), 'e1', ant(60), [...pres(ant(60)), est(ant(12), 'Esperando respuesta a vista Art. 3')],
    { sol: solM('CAFÉ DEL PUERTO', 'Denominativa', per('Café del Puerto S.R.L.', '21 345670 0010', { dir: 'Rambla Portuaria 120' }), REP.ana, [43, 'Servicios de restauración (alimentación); cafeterías.']) }),
  X('593697', 'BRISA', 'Marca denominativa', 'Para asignar responsable de examen de fondo', '—', 'e1', ant(21), pres(ant(21)),
    { sol: solM('BRISA', 'Denominativa', per('Brisa Textil S.A.', '21 456780 0015', { dir: 'Camino Maldonado 4100' }), REP.ana, [24, 'Tejidos y productos textiles; ropa de cama y de mesa.']) }),
  X('593698', 'NORDIK', 'Marca denominativa', 'Concedida', dmy(dia(3300)), 'e1', ant(240), [...pres(ant(240)), est(ant(60), 'Concedida')],
    { sol: solM('NORDIK', 'Denominativa', per('Nordik Equipamientos Ltda.', '21 567891 0018', { dir: 'Av. Millán 2800' }), REP.ana, [9, 'Aparatos e instrumentos científicos, de medición y de señalización.']) }),
  X('593699', 'ZAFRA (renovación)', 'Marca denominativa', 'Para asignar responsable de examen de renovaciones', '—', 'e1', ant(9), pres(ant(9)),
    { sol: solM('ZAFRA', 'Denominativa', per('Zafra Agro S.A.', '21 678902 0011', { dir: 'Ruta 1 km 30', loc: 'San José', depto: 'San José' }), REP.ana, [33, 'Bebidas alcohólicas, excepto cervezas.']) }),
  X('000005', 'Sensor de humedad de suelo', 'Patente', 'En examen de forma', '—', 'e1', ant(21), [...pres(ant(21)), est(ant(14), 'En examen de forma')]),
  X('593700', 'Método de purificación de agua', 'Patente', 'Esperando respuesta a vista de forma', dm(dia(5)), 'e1', ant(48), [...pres(ant(48)), est(ant(25), 'Esperando respuesta a vista de forma')],
    { sol: solP('Patente de invención', 'Método de purificación de agua', 'Método que combina filtración por membrana y radiación ultravioleta para potabilizar agua de pozo.', per('Hidro Sur S.A.', '21 789013 0016', { dir: 'Camino Maldonado 5600' }), [['Lucía Fernández', 'Uruguaya', 'Uruguay', 'Femenino']], REP.ana) }),
  X('593701', 'Cierre hermético para envases', 'Modelo de utilidad', 'Esperando plazo de pago tasa publicación', '—', 'e1', ant(70), [...pres(ant(70)), est(ant(35), 'Esperando plazo de pago tasa publicación')],
    { sol: solP('Modelo de utilidad', 'Cierre hermético para envases', 'Tapa con doble reborde que mejora el sellado de envases plásticos reutilizables.', per('Envases del Plata S.A.', '21 890124 0019', { dir: 'Ruta 8 km 17', loc: 'Pando', depto: 'Canelones' }), [['Martín Silva', 'Uruguaya', 'Uruguay', 'Masculino']], REP.ana) }),
  X('593702', 'Facturador Pyme', 'Software', 'Para emitir certificado de inscripción', '—', 'e1', ant(14), [...pres(ant(14)), est(ant(9), 'Para emitir certificado de inscripción')],
    { sol: solS('Facturador Pyme', '2.3', 'Programa de facturación electrónica para pequeñas empresas.', { ...per('Contasoft S.R.L.', '21 901235 0012', { dir: 'Yaguarón 1400' }) }, [['Sofía Acosta', '3.987.654-1', 'Femenino']]) }),
  X('000006', 'Silla apilable', 'Diseño industrial', 'Presentado', '—', 'e1', ant(10), pres(ant(10))),
  X('593703', 'Transferencia · exp. 000002', 'Escrito', 'Presentado', '—', 'e1', ant(6), pres(ant(6)), { ref: '000002', datos: { codigo: 'CTC', area: 'Marcas' }, nbr: 27796 }),
  X('593704', 'Cambio de domicilio · exp. 593698', 'Escrito', 'Presentado', '—', 'e1', ant(2), pres(ant(2)), { ref: '593698', datos: { codigo: 'CDO', area: 'Marcas' }, nbr: 27799 }),
  // Estudio Norte (e2)
  X('000004', 'NAVEGA', 'Marca denominativa', 'Presentado', '—', 'e2', ant(13), pres(ant(13))),
  X('593692', 'SOLEIL HOTEL', 'Marca mixta', 'Concedida', dmy(dia(3420)), 'e2', ant(300), [...pres(ant(300)), est(ant(80), 'Concedida')],
    { sol: solM('SOLEIL HOTEL', 'Mixta', per('Soleil Hotelería S.A.', '21 012346 0014', { dir: 'Rambla República de México 5500' }), REP.marta, [43, 'Servicios de alojamiento temporal; hoteles.']) }),
  X('593693', 'MERCADO ABIERTO', 'Marca denominativa', 'Esperando respuesta al traslado de oposiciones', dm(dia(3)), 'e2', ant(120), [...pres(ant(120)), est(ant(55), 'Esperando plazo de presentación de oposiciones'), est(ant(27), 'Esperando respuesta al traslado de oposiciones')],
    { sol: solM('MERCADO ABIERTO', 'Denominativa', per('Mercado Abierto S.A.', '21 123457 0017', { dir: 'Av. 18 de Julio 1900' }), REP.marta, [35, 'Publicidad; gestión de negocios comerciales; servicios de comercio minorista.']) }),
  X('593694', 'PAN DE LA ABUELA', 'Marca denominativa', 'Desestimada por Art 92 inc 1 Reg', '—', 'e2', ant(75), [...pres(ant(75)), est(ant(8), 'Desestimada por Art 92 inc 1 Reg')],
    { sol: solM('PAN DE LA ABUELA', 'Denominativa', per('Panificadora Don Bosco Ltda.', '21 234568 0010', { dir: 'Garibaldi 2200' }), REP.marta, [30, 'Pan, pastelería y confitería.']) }),
  X('593705', 'Sistema de riego por goteo', 'Patente', 'En examen de fondo', '—', 'e2', ant(300), [...pres(ant(300)), est(ant(200), 'En examen de fondo')],
    { sol: solP('Patente de invención', 'Sistema de riego por goteo', 'Red de riego con emisores autocompensados que ajusta el caudal según la pendiente del terreno.', per('Riego Oriental S.A.', '21 345671 0013', { dir: 'Camino Carrasco 1500' }), [['Gabriela Techera', 'Uruguaya', 'Uruguay', 'Femenino'], ['Andrés Pereira', 'Uruguaya', 'Uruguay', 'Masculino']], REP.marta) }),
  // Personales
  X('000003', 'Gestor de turnos', 'Software', 'En examen de forma', '—', 'personal', ant(67), [{ f: ant(67), x: 'Presentado' }, est(ant(64), 'En examen de forma')], { pago: 'Sin costo', u: ANA }),
  X('593680', 'ALMA ORGÁNICA', 'Marca mixta', 'Para asignar responsable de examen de fondo', '—', 'personal', ant(35), pres(ant(35)), { u: '3.210.987-6', sol: solM('ALMA ORGÁNICA', 'Mixta', per('Alma Orgánica S.A.', '21 456782 0016', { dir: 'Av. Italia 4400' }), REP.pablo, [3, 'Cosméticos naturales y productos de perfumería.']) }),
  X('593681', 'TIENDA 33', 'Marca denominativa', 'Vista de forma', dm(hoy), 'personal', ant(40), [...pres(ant(40)), est(iso(hab(-10)), 'Vista de forma')], { u: '3.210.987-6', sol: solM('TIENDA 33', 'Denominativa', per('Tienda 33 Ltda.', '21 567893 0019', { dir: 'Av. Agraciada 1500' }), REP.pablo, [35, 'Servicios de comercio minorista de artículos para el hogar.']) }),
  X('593682', 'PASTA FRESCA DON LUIS', 'Marca denominativa', 'Tenida por desistida por Art 92 inc 2 Reg', '—', 'personal', ant(110), [...pres(ant(110)), est(ant(5), 'Tenida por desistida por Art 92 inc 2 Reg')], { u: '3.210.987-6', sol: solM('PASTA FRESCA DON LUIS', 'Denominativa', per('Luis Machado', '3.111.222-4', { fisica: true, dir: 'Larrañaga 3100' }), REP.pablo, [30, 'Pastas alimenticias frescas.']) }),
  X('593683', 'LA CHACRA', 'Marca denominativa', 'Esperando publicación', '—', 'personal', ant(50), [...pres(ant(50)), est(ant(10), 'Esperando publicación')], { u: '3.210.987-6', sol: solM('LA CHACRA', 'Denominativa', per('La Chacra Carnes S.A.', '21 678904 0012', { dir: 'Ruta 5 km 45', loc: 'Las Piedras', depto: 'Canelones' }), REP.pablo, [29, 'Carne, pescado, carne de ave y caza.']) }),
  X('593686', 'Secador solar de granos', 'Patente', 'Esperando plazo de pago tasa examen de fondo', '—', 'personal', ant(160), [...pres(ant(160)), est(ant(30), 'Esperando plazo de pago tasa examen de fondo')], { u: '4.321.098-7', descRev: [{ ...D.INV, doc: '4.321.098-7', estado: 'Aprobado' }],
    sol: solP('Patente de invención', 'Secador solar de granos', 'Cámara de secado que aprovecha la radiación solar y un flujo de aire controlado para secar arroz y trigo sin combustible.', per('Diego Rocha', '4.321.098-7', { fisica: true, dir: 'Ruta 5 km 60', loc: 'Canelones', depto: 'Canelones' }), [['Diego Rocha', 'Uruguaya', 'Uruguay', 'Masculino']], null, 'Ruta 5 km 60, Canelones') }),
  X('593687', 'Soporte plegable para tractor', 'Modelo de utilidad', 'Esperando respuesta a vista de forma', dm(dia(-2)), 'personal', ant(50), [...pres(ant(50)), est(ant(32), 'Esperando respuesta a vista de forma')], { u: '4.321.098-7', descRev: [{ ...D.INV, doc: '4.321.098-7', estado: 'En revisión' }],
    sol: solP('Modelo de utilidad', 'Soporte plegable para tractor', 'Soporte articulado que se pliega para guardar herramientas de enganche.', per('Diego Rocha', '4.321.098-7', { fisica: true, dir: 'Ruta 5 km 60', loc: 'Canelones', depto: 'Canelones' }), [['Diego Rocha', 'Uruguaya', 'Uruguay', 'Masculino']], null, 'Ruta 5 km 60, Canelones') }),
  X('593670', 'BLUE HARBOR COFFEE', 'Marca mixta', 'Esperando respuesta a vista Art. 3', dm(hab(20)), 'personal', ant(25), [...pres(ant(25)), est(iso(hab(-10)), 'Esperando respuesta a vista Art. 3')], { u: 'US-X1234567', sol: solM('BLUE HARBOR COFFEE', 'Mixta', per('Emily Carter', 'US-X1234567', { fisica: true, nac: 'Estadounidense', dir: '245 Harbor St', loc: 'Portland', depto: 'Maine', pais: 'Estados Unidos' }), REP.marta, [30, 'Café, té, cacao y sucedáneos del café.']) }),
  X('593671', 'HARBOR ROASTERS', 'Marca denominativa', 'Para asignar responsable de examen de fondo', '—', 'personal', ant(25), pres(ant(25)), { u: 'US-X1234567', sol: solM('HARBOR ROASTERS', 'Denominativa', per('Emily Carter', 'US-X1234567', { fisica: true, nac: 'Estadounidense', dir: '245 Harbor St', loc: 'Portland', depto: 'Maine', pais: 'Estados Unidos' }), REP.marta, [30, 'Café tostado y molido.']) }),
  X('593660', 'TALLERES HB', 'Marca denominativa', 'Para asignar responsable de estudio de exoneración o descuento', '—', 'personal', ant(6), pres(ant(6)), { u: '2.987.654-3', descRev: [{ ...D.PYME, doc: '2.987.654-3', estado: 'Diferencia a abonar' }], sol: solM('TALLERES HB', 'Denominativa', per('Taller Hugo Benítez S.R.L.', '21 789015 0013', { dir: 'Millán 3300' }), null, [37, 'Servicios de reparación y mantenimiento de vehículos.'], 'Millán 3300, Montevideo') }),
  X('593661', 'HB AUTOPARTES', 'Marca denominativa', 'En examen de fondo (antecedentes)', '—', 'personal', ant(80), [...pres(ant(80)), est(ant(40), 'En examen de fondo (antecedentes)')], { u: '2.987.654-3', sol: solM('HB AUTOPARTES', 'Denominativa', per('Taller Hugo Benítez S.R.L.', '21 789015 0013', { dir: 'Millán 3300' }), null, [12, 'Vehículos; aparatos de locomoción terrestre y repuestos.'], 'Millán 3300, Montevideo') }),
  X('593650', 'DULCE SOSA', 'Marca denominativa', 'En examen de forma', '—', 'personal', ant(9), [...pres(ant(9)), est(ant(5), 'En examen de forma')], { u: '4.567.890-1', sol: solM('DULCE SOSA', 'Denominativa', per('Carla Sosa', '4.567.890-1', { fisica: true, dir: 'Av. Brasil 2100' }), null, [30, 'Repostería, tortas y dulces caseros.'], 'Av. Brasil 2100, Montevideo') }),
]

// ---- Notificaciones ----
const nA = (id, ctx, tag, num, t, plazo, o = {}) => ({ id, ctx, tag, t: `${tag} · ${num} · ${t}`, plazo: plazo ? dm(plazo) : '', estado: 'Sin abrir', ...o })
const ab = (por, f) => ({ estado: 'Notificada', por, fecha: es(f) })
export const AVISOS_EJ = [
  // Estudio Ejemplo
  nA('a1', 'e1', 'Resolución', '000002', 'LUMEN', hab(2)),
  nA('a2', 'e1', 'Vista de forma', '000001', 'AURORA', hab(2), { emitido: iso(hab(-8)) }),
  nA('a3', 'e1', 'Título disponible', '000002', 'LUMEN', null, ab('Ana Pérez', dia(-21))),
  nA('a5', 'e1', 'Vista Art. 3', '593696', 'CAFÉ DEL PUERTO', dia(18), { ...ab('Luis Gómez', dia(-9)), emitido: ant(12) }),
  nA('a6', 'e1', 'Vista de forma', '593700', 'Método de purificación de agua', dia(5), { emitido: ant(25) }),
  nA('a7', 'e1', 'Informe de búsqueda', '593701', 'Cierre hermético para envases', null, ab('Ana Pérez', dia(-30))),
  nA('a8', 'e1', 'Informe de recepción', '593702', 'Facturador Pyme', null, ab('Carla Sosa', dia(-8))),
  nA('a9', 'e1', 'Título disponible', '593698', 'NORDIK', null, ab('Ana Pérez', dia(-3))),
  // Estudio Norte
  nA('b1', 'e2', 'Traslado de oposición', '593693', 'MERCADO ABIERTO', dia(3), { emitido: ant(27) }),
  nA('b2', 'e2', 'Resolución desestimación', '593694', 'PAN DE LA ABUELA', null, ab('Marta Díaz', dia(-7))),
  nA('b3', 'e2', 'Vista de examen de fondo', '593705', 'Sistema de riego por goteo', dia(40), { emitido: ant(5) }),
  nA('b4', 'e2', 'Título disponible', '593692', 'SOLEIL HOTEL', null, ab('Inés Acosta', dia(-60))),
  // Personales
  nA('a4', 'personal', 'Vista', '000003', 'Gestor de turnos', hab(6), { u: ANA }),
  nA('p1', 'personal', 'Vista de forma', '593681', 'TIENDA 33', hoy, { u: '3.210.987-6', emitido: iso(hab(-10)) }),
  nA('p2', 'personal', 'Resolución tenga desistida (Art. 92)', '593682', 'PASTA FRESCA DON LUIS', null, { u: '3.210.987-6', estado: 'Notificada', por: 'Sistema (venció el plazo para abrirla)', fecha: es(dia(-5)) }),
  nA('d1', 'personal', 'Vista de forma', '593687', 'Soporte plegable para tractor', dia(-2), { u: '4.321.098-7', emitido: ant(32) }),
  nA('e0', 'personal', 'Vista Art. 3 (falta carta poder y pago)', '593670', 'BLUE HARBOR COFFEE', hab(20), { u: 'US-X1234567', emitido: iso(hab(-10)) }),
  nA('h1', 'personal', 'Vista por descuento o exoneración', '593660', 'TALLERES HB', dia(4), { u: '2.987.654-3', emitido: ant(6) }),
]
