import { buscarTasas } from './tarifario.js'
import { TASAS, UI_VALOR, pesos, fmt, fmtUI } from './tasas.js'
// Fuentes que usa el asistente. En el sistema real: documentos cargados por funcionarios + tasas desde SPO.
export const FUENTES = [
  { id: 'tasas', n: 'Tasas en U.I.', s: `Sincronizado con SPO. U.I. ${UI_VALOR} al 1/12/2026.`, auto: true },
  { id: 'guia', n: 'Guía de examen de marcas', s: 'Guía de examen y procedimiento de signos distintivos, versión 2024 (Circular 16/2024) · páginas indexadas' },
  { id: 'c7', n: 'Circular 7/2026: herramientas de apoyo a la gestión', s: 'Documentos digitalizados con OCR, solo PDF, sin fotografías; poderes legibles; dirección actualizada; certificados urgentes suspendidos · texto completo indexado' },
  { id: 'c9', n: 'Circular 9/2026: agentes de la propiedad industrial', s: 'Poderes con vigencia de 10 años, firmas del agente y del mandante, escritos de recursos con firma letrada y timbre profesional ($270 hasta el 31/12/2026) · texto completo indexado' },
  { id: 'gpat', n: 'Guía de procedimiento y examen de patentes (2018) y Guía del solicitante de patentes (2019)', s: 'Patentes de invención, modelos de utilidad y diseños industriales · páginas indexadas' },
  { id: 'c1-25', n: 'Circular 1/2025: registro de obras de software', s: 'Entrega de dos ejemplares (medio físico o transferencia electrónica coordinada) con el número de seguimiento · texto completo indexado' },
  { id: 'c18', n: 'Circular 18/2024: descripciones de clase', s: 'Sin caracteres ocultos o de control' },
  { id: 'r6', n: 'Resolución 6/2026: vistas de interés', s: 'Plazo de respuesta a confirmar con DNPI' },
  { id: 'r7', n: 'Resolución 7/2026: Niza 2027', s: 'NCL 13-2027 desde el 1/1/2027' },
  { id: 'c10', n: 'Circular 10: pronto despacho', s: 'Motivo externo al solicitante y prueba obligatorios' },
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
export const PANT = {
  '/inicio': { n: 'Inicio', ayuda: 'Desde Inicio elegís qué querés presentar, retomás un borrador o ves tus avisos urgentes. Los borradores se guardan 7 días.', sug: ['¿Qué puedo presentar?', '¿Cuánto dura un borrador?', '¿Qué tengo pendiente?'] },
  '/nuevo': { n: 'Nueva solicitud', ayuda: 'Elegí el tipo de trámite: marca, patente, modelo o diseño, registro de software o un escrito sobre un expediente existente.', sug: ['¿Qué diferencia hay entre patente y modelo?', '¿El software se paga?', '¿Qué es un escrito?'] },
  '/marca': { n: 'Solicitud de marca', ayuda: 'Estás armando una solicitud de marca: titular, la marca, clases de Niza, representante y revisión. Cada cambio se guarda solo.', sug: ['¿Cuánto cuesta?', 'Vendo ropa online, ¿qué clases uso?', '¿Qué es "Personalizado"?'] },
  '/patente': { n: 'Patente, modelo o diseño', ayuda: 'Cargás inventores, descripción y reivindicaciones. El costo depende de la cantidad de reivindicaciones.', sug: ['¿Cuánto cuesta una patente?', '¿Qué son las reivindicaciones?', '¿Qué documentos necesito?'] },
  '/software': { n: 'Registro de software', ayuda: 'Cargás autores, titulares y la obra. El registro de software es gratuito.', sug: ['¿Es gratis?', '¿Qué archivos tengo que subir?', '¿Quién es el titular?'] },
  '/escrito': { n: 'Escritos', ayuda: 'Un escrito es un trámite sobre un expediente que ya existe: renovación, cambio de domicilio o nombre, transferencia, licencia. Cada tipo tiene su tasa.', sug: ['¿Cuánto cuesta cambiar el domicilio?', '¿Cómo renuevo una marca?', '¿Qué expediente elijo?'] },
  '/carrito': { n: 'Carrito', ayuda: 'En el carrito ves todo lo que vas a pagar, en U.I. y en pesos. Pagás todo junto con la pasarela de Antel. Podés quitar ítems antes de pagar.', sug: ['¿Cómo pago?', '¿Puedo pagar solo una parte?', '¿Qué pasa si falla el pago?'] },
  '/pago': { n: 'Pago', ayuda: 'Estás en la pasarela de pagos de Antel (simulada en esta maqueta). Si se aprueba, se presentan las solicitudes y recibís los números de expediente.', sug: ['¿Qué pasa si se rechaza?', '¿Me llega comprobante?'] },
  '/confirmacion': { n: 'Confirmación', ayuda: 'Tu solicitud ya fue presentada. Desde Avisos vas a recibir lo que DNPI te notifique sobre este expediente.', sug: ['¿Qué pasa ahora?', '¿Cuánto demora el examen?'] },
  '/avisos': { n: 'Avisos', ayuda: 'Acá llegan las notificaciones de DNPI. La notificación se da por hecha al abrirla o al vencer el plazo, y en un estudio la recibe el estudio. Para abrirlas hace falta el permiso Notificarse.', sug: ['¿Qué pasa si no abro un aviso?', '¿Quién se notifica en un estudio?', '¿Cómo respondo una observación?'] },
  '/plazos': { n: 'Plazos', ayuda: 'El tablero de plazos es del estudio: muestra vencimientos de todos sus expedientes. En el contexto personal no aplica.', sug: ['¿Cómo veo mis vencimientos?', '¿Qué pasa si vence un plazo?'] },
  '/estudio': { n: 'Estudios', ayuda: 'Acá pedís el alta como estudio (DNPI la aprueba) y administrás colaboradores: los invitás por correo o cédula, aceptan con ID Uruguay y les asignás permisos.', sug: ['¿Cómo agrego un colaborador?', '¿Qué permisos hay?', '¿Qué pasa si alguien se va del estudio?'] },
  '/enlaces': { n: 'Enlaces de interés', ayuda: 'Enlaces útiles de DNPI, como la base pública y las marcas diarias.', sug: ['¿Dónde veo las marcas diarias?'] },
}
export const PASOS = {
  Titular: 'En este paso va quien será dueño de la marca. Si sos vos, tocá "El titular soy yo". También podés usar un titular guardado en este navegador.',
  'La marca': 'Escribí la denominación tal como querés registrarla. Si lleva logo, marcá "mixta": cambia la tasa. Podés agregar traducción o colores.',
  Clases: 'Elegí la clase por número y marcá las opciones que describen tu producto o servicio. Cada clase adicional se paga aparte. Si editás la descripción queda como "Personalizado".',
  Representante: 'Indicá cómo presentás: por el estudio, como agente independiente, o sin número de agente (con carta poder o el propio titular). También podés cargar prioridad extranjera.',
  Revisar: 'Revisá los datos y el total. Al continuar queda en el carrito y pagás con la pasarela de Antel.',
  Inventores: 'Cargá a los inventores y al solicitante. Los datos del solicitante pueden coincidir con los del titular.',
  Autores: 'Cargá a todos los autores. Si hay varios titulares, agregalos aparte.',
}
const ruta = (r) => Object.keys(PANT).find((k) => r === k || r.startsWith(k + '/')) || '/inicio'
export const pantalla = (r) => PANT[ruta(r)]
// info: { ruta, paso, ctxNombre, esEstudio, carrito, avisos (sin abrir), expedientes, perm }
export function estado(info) {
  const p = []
  p.push(`Estás actuando ${info.esEstudio ? 'como ' + info.ctxNombre : 'a título personal'}.`)
  p.push(info.carrito ? `Tenés ${info.carrito} ítem(s) en el carrito.` : 'El carrito está vacío.')
  p.push(info.avisos ? `Hay ${info.avisos} aviso(s) sin abrir${info.puedeNotificarse ? '' : ', pero no tenés el permiso Notificarse para abrirlos'}.` : 'No hay avisos sin abrir.')
  return p.join(' ')
}
// Devuelve { t, src, clases? }. En el sistema real responde un modelo con las fuentes cargadas por DNPI y el contexto de la pantalla.
export function responder(q, info = {}) {
  const l = q.toLowerCase(); const P = pantalla(info.ruta || '/inicio')
  if (/^(hola|buen|hey|qu[eé] tal)/.test(l.trim())) return { t: `Hola. Estás en ${P.n}. Puedo ayudarte con esta pantalla, costos, plazos y clases de Niza. ¿Qué necesitás?` }
  if (/d[oó]nde estoy|qu[eé] hago (ac[aá]|ahora)|ayuda|c[oó]mo (funciona|sigo|contin)|no entiendo|qu[eé] es esto|para qu[eé] sirve/.test(l)) return { t: P.ayuda + (info.paso && PASOS[info.paso] ? ' ' + PASOS[info.paso] : ''), src: 'Guía de presentación' }
  if (/qu[eé] me falta|pendiente|resumen|c[oó]mo voy|estado|mi cuenta/.test(l)) return { t: estado(info), src: 'Tu cuenta' }
  if (/borrador/.test(l)) return { t: 'Los borradores se guardan solos y duran 7 días. Los retomás desde Inicio. Si cambiás de contexto (personal o estudio), cada uno tiene sus propios borradores.', src: 'Preguntas frecuentes de presentación' }
  if (/estudio|colaborador|invit|permiso|rol/.test(l) && !/aviso|notific/.test(l)) return { t: 'Un estudio se solicita desde Estudios y lo aprueba DNPI. Después invitás colaboradores por correo o cédula; aceptan con ID Uruguay y les asignás permisos: Preparar, Pagar, Presentar, Notificarse y Administrar usuarios. Si alguien se va, pierde el acceso pero los expedientes quedan en el estudio.', src: 'Guía de estudios' }
  if (/contexto|actuando|cambiar de|personal o/.test(l)) return { t: 'Arriba de todo elegís "Actuando como": a título personal o en nombre de un estudio. Lo que presentes queda a nombre de ese contexto, y cada uno tiene su carrito, borradores y avisos.', src: 'Guía de estudios' }
  if (/c[oó]mo pago|pasarela|antel|rechaz|comprobante|tarjeta/.test(l)) return { t: 'Todos los pagos van por la pasarela de Antel. Si se aprueba, se presentan las solicitudes del carrito y recibís los números. Si se rechaza, no se presenta nada y podés reintentar desde el carrito. Para pagar en un estudio hace falta el permiso Pagar.', src: 'Preguntas frecuentes de presentación' }
  if (/descuento|pyme|mipyme|rebaja|bonifica/.test(l)) return { t: 'Hay descuento para mipymes con Certificado Pyme vigente, pero solo en algunos servicios. En el paso Revisar tildás que el titular es mipyme y verificamos el certificado en DINAPYME; si está vigente, el descuento se aplica solo y se ve como una línea aparte.', src: 'Tasas y descuentos' }
  if (/cuest|tasa|precio|cu[aá]nto|cobran/.test(l)) {
    if (/patente|inven/.test(l) || info.ruta === '/patente') return { t: `Una patente de invención cuesta ${fmtUI(TASAS.patenteInv)} (hoy $ ${fmt(pesos(TASAS.patenteInv))}). Si tiene más de 10 reivindicaciones se suma un excedente por cada una. Un modelo o diseño cuesta ${fmtUI(TASAS.modelo)}.`, src: 'Tasas en U.I. (SPO)' }
    if (/domicilio|nombre/.test(l)) return { t: `Un cambio de domicilio o de nombre cuesta ${fmtUI(TASAS.cambioDomicilio)} (hoy $ ${fmt(pesos(TASAS.cambioDomicilio))}).`, src: 'Tasas en U.I. (SPO)' }
    if (/transfer|licencia/.test(l)) return { t: `Una transferencia cuesta ${fmtUI(TASAS.transferencia)} y una licencia ${fmtUI(TASAS.licencia)}.`, src: 'Tasas en U.I. (SPO)' }
    if (/software/.test(l) || info.ruta === '/software') return { t: 'El registro de software es un trámite gratuito.', src: 'Guía de registro de software' }
    if (/renov|anualidad|oposici|anulaci|certificad|constancia|testimonio|t[ií]tulo|embargo|prenda|matr[ií]cula|cancelaci|examen de fondo|pr[oó]rroga|b[uú]squeda|concesi|observaciones|prioridad|publicaci|franquicia|rescisi/.test(l)) {
      const r = buscarTasas(q, 4)
      if (r.length) return { t: 'Según el tarifario oficial: ' + r.map((x) => `${x.grupo}, ${x.concepto}: ${x.ui === null ? 'exonerado' : `${fmtUI(x.ui)} ($ ${fmt(pesos(x.ui))})`}`).join('; ') + '.', src: 'Tarifario oficial 1/12/2026' }
    }
    const m = /mixt|emblem|logo/.test(l)
    const a = m ? TASAS.marcaMixta : TASAS.marcaDen, b = m ? TASAS.marcaMixtaAd : TASAS.marcaDenAd
    return { t: `Una marca ${m ? 'emblemática o mixta' : 'denominativa'} de 1 clase cuesta ${fmtUI(a)} (hoy $ ${fmt(pesos(a))}) y cada clase adicional ${fmtUI(b)} ($ ${fmt(pesos(b))}). La U.I. vale ${UI_VALOR} y se actualiza todos los meses.`, src: 'Tasas en U.I. (SPO)' }
  }
  if (/plazo|demora|tarda|notific|aviso|observaci|vence/.test(l)) return { t: 'Después de presentar, el examen de forma revisa la solicitud. Si hay observaciones recibís un aviso en Avisos. La notificación se da por hecha al abrirla o al vencer el plazo, y en un estudio la recibe el estudio (o su usuario responsable). Si no la abrís, igual corre el plazo.', src: 'Preguntas frecuentes de presentación' }
  if (/software|programa/.test(l) && /registr|gratis|costo|cuest|archivo|subir/.test(l)) return { t: /archivo|subir/.test(l) ? 'Los archivos requeridos para el registro de software están por confirmarse con DNPI. En general se pide la obra o su descripción y los datos de autores y titulares.' : 'El registro de software es un trámite gratuito.', src: 'Guía de registro de software' }
  if (/personaliz|descripci|mi propio texto/.test(l)) return { t: 'En cada clase podés elegir opciones de la lista o editar la descripción completa. Si la editás queda marcada como "Personalizado" y DNPI puede pedirte que la ajustes.', src: 'Guía de examen de marcas' }
  if (/niza|versi[oó]n/.test(l) || (/clases/.test(l) && !/qu[eé]|cu[aá]l/.test(l))) return { t: 'La clasificación de Niza tiene 45 clases: 34 de productos y 11 de servicios. Arriba del selector ves la versión que DNPI está usando.', src: 'Clasificación de Niza (OMPI)' }
  if (/prioridad/.test(l)) return { t: 'Si ya presentaste la misma marca en otro país hace menos de 6 meses, podés reclamar prioridad. Cargá país, fecha y número en el paso Representante.', src: 'Guía de examen de marcas' }
  if (/titular/.test(l)) return { t: 'El titular es quien va a ser dueño de lo que presentás. Puede ser quien solicita ("El titular soy yo") u otra persona o empresa.', src: 'Preguntas frecuentes de presentación' }
  if (/reivindic/.test(l)) return { t: 'Las reivindicaciones definen lo que querés proteger con la patente. Hasta 10 entran en la tasa base; las siguientes pagan un excedente.', src: 'Guía de patentes' }
  if (/patente|modelo|dise[ñn]o/.test(l) && /diferencia|qu[eé]/.test(l)) return { t: 'La patente de invención protege una solución técnica nueva. El modelo de utilidad, una mejora de forma en un objeto. El diseño industrial, su apariencia. Cada uno tiene su tasa.', src: 'Guía de patentes' }
  if (/escrito|renov/.test(l)) return { t: 'Un escrito es un trámite sobre un expediente existente: renovación, cambio de domicilio o nombre, transferencia o licencia. Lo elegís desde Nueva solicitud → Escrito.', src: 'Guía de escritos' }
  if (/marcas diarias|base p[uú]blica/.test(l)) return { t: 'Los enlaces a la base pública y a las marcas diarias están en Enlaces de interés, al pie de la página.', src: 'Enlaces de interés' }
  if (/qu[eé] pasa ahora|despu[eé]s de presentar/.test(l)) return { t: 'Tu solicitud entra en examen de forma. Si está todo bien sigue su curso; si no, te llega un aviso con un plazo para responder.', src: 'Preguntas frecuentes de presentación' }
  const cl = sugerirClases(l)
  if (cl.length) return { t: `Por lo que describís, te sirven ${cl.map((n) => `la clase ${n} (${NIZA[n - 1].t.toLowerCase()})`).join(', ')}. Cada clase adicional se paga aparte. No puedo anticipar si la marca será concedida.`, src: 'Clasificación de Niza (OMPI)', clases: cl }
  return { t: `No tengo ese dato cargado todavía. Estás en ${P.n}: probá con una de las preguntas sugeridas o contame qué vendés o hacés y te sugiero clases.`, src: null }
}
