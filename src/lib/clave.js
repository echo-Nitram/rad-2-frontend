// Claves de IPAS. Expediente: FILE_SEQ/FILE_TYP/FILE_SER/FILE_NBR. Escrito: DOC_ORI/DOC_LOG/DOC_SER/DOC_NBR.
// El TYP distingue mayúsculas y minúsculas. La serie de los expedientes de 2026 es siempre 1.
export const tipoIpas = (k = '') => (/escrito/i.test(k) ? null : /marca/i.test(k) ? { seq: 'MA', typ: 'M' } : /denominaci|indicaci/i.test(k) ? { seq: 'MA', typ: 'D' } : /software/i.test(k) ? { seq: 'PA', typ: 'w' } : /dise/i.test(k) ? { seq: 'PA', typ: 's' } : /modelo/i.test(k) ? { seq: 'PA', typ: 'u' } : { seq: 'PA', typ: 'a' })
export const claveExp = (x) => { const t = tipoIpas(x?.k); return t ? `${t.seq}/${t.typ}/1/${Number(x.n)}` : '' }
// Origen del escrito: MA (marcas), PA (patentes) o SO (software). Sale del área del escrito o del expediente al que se refiere.
export const origenEsc = (x, todos = []) => { const r = todos.find((y) => y.n === x.ref); return /software/i.test(r?.k || '') ? 'SO' : (x.datos?.area || (/marca/i.test(r?.k || '') ? 'Marcas' : 'Patentes')) === 'Marcas' ? 'MA' : 'PA' }
export const claveEsc = (x, todos = []) => `${origenEsc(x, todos)}/E/${(x.f || new Date().toISOString()).slice(0, 4)}/${x.nbr || Number(x.n)}`
// Clave que se muestra de cualquier trámite.
export const claveDe = (x, todos = []) => (x?.k === 'Escrito' ? claveEsc(x, todos) : claveExp(x))
