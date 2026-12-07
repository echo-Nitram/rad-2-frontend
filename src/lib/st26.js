// Revisión de formalidad de un listado de secuencias ST.26 (OMPI). No reemplaza al WIPO Sequence Validator:
// no valida contra el DTD ni aplica todas las reglas de verificación. Clasificación y criterio a confirmar con DNPI.
const hijo = (el, n) => [...el.children].find((c) => c.tagName === n)
const txt = (el, n) => (hijo(el, n)?.textContent || '').trim()
export function validarST26(texto) {
  const errores = []; const avisos = []; const info = { n: 0 }
  const t = String(texto || '').replace(/^﻿/, '')
  if (!t.trim()) return { errores: ['El archivo está vacío.'], avisos, info }
  if (/<1[0-9]{2}>|<2[0-9]{2}>/.test(t) && !/^\s*<\?xml/.test(t)) return { errores: ['Parece un listado ST.25 (texto con campos <110>, <210>…). Desde el 1/7/2022 se pide el formato ST.26 en XML.'], avisos, info }
  const l = t.split(/\r?\n/)
  if (!/^<\?xml\s+version="1\.0"\s+encoding="UTF-8"\s*\?>/i.test(l[0].trim())) errores.push('La primera línea debe ser la declaración XML con codificación UTF-8: <?xml version="1.0" encoding="UTF-8"?>.')
  const dt = /<!DOCTYPE\s+ST26SequenceListing[^>]*>/i.exec(t)
  if (!dt) errores.push('Falta la línea DOCTYPE que referencia el DTD del ST.26 (ST26SequenceListing).')
  else if (!/V1_3/i.test(dt[0])) avisos.push('El DOCTYPE no indica la versión V1_3 del DTD.')
  const doc = new DOMParser().parseFromString(t, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length) { errores.push('El archivo no es un XML válido (hay etiquetas mal cerradas o caracteres no permitidos).'); return { errores, avisos, info } }
  const raiz = doc.documentElement
  if (raiz.tagName !== 'ST26SequenceListing') { errores.push('El elemento raíz debe ser ST26SequenceListing.'); return { errores, avisos, info } }
  if (!hijo(raiz, 'ApplicantName') && !hijo(raiz, 'ApplicationIdentification')) avisos.push('No encontré los datos generales (solicitante / identificación de la solicitud).')
  if (!hijo(raiz, 'InventionTitle')) avisos.push('Falta el título de la invención en los datos generales.')
  const S = [...raiz.children].filter((c) => c.tagName === 'SequenceData'); info.n = S.length
  if (!S.length) { errores.push('No hay ninguna secuencia (elementos SequenceData).'); return { errores, avisos, info } }
  const tot = txt(raiz, 'SequenceTotalQuantity'); if (tot && +tot !== S.length) errores.push(`SequenceTotalQuantity dice ${tot} pero el archivo tiene ${S.length} secuencia(s).`)
  const mal = (m) => { if (errores.length < 25) errores.push(m) }
  S.forEach((s, i) => { const id = s.getAttribute('sequenceIDNumber'); const p = `Secuencia ${id || i + 1}: `
    if (+id !== i + 1) mal(`${p}los números de identificación deben ser consecutivos desde 1 (acá debería ser ${i + 1}).`)
    const q = hijo(s, 'INSDSeq'); if (!q) { mal(p + 'falta INSDSeq.'); return }
    const seq = txt(q, 'INSDSeq_sequence'); if (seq === '000') return // secuencia omitida
    const mol = txt(q, 'INSDSeq_moltype'); const aa = mol === 'AA'
    if (!['DNA', 'RNA', 'AA'].includes(mol)) mal(`${p}el tipo de molécula debe ser DNA, RNA o AA.`)
    if (/[\s\d.,;:]/.test(seq)) mal(`${p}la secuencia no puede tener espacios, números ni signos de puntuación.`)
    else if (aa && /[a-z]/.test(seq)) mal(`${p}los aminoácidos van en mayúsculas.`)
    else if (!aa && /[A-Z]/.test(seq)) mal(`${p}los nucleótidos van en minúsculas.`)
    else if (!aa && /u/.test(seq) && mol === 'DNA') mal(`${p}la letra "u" no se admite en nucleótidos (el ARN se escribe con "t").`)
    const len = txt(q, 'INSDSeq_length'); if (len && +len !== seq.length) mal(`${p}la longitud declarada (${len}) no coincide con la secuencia (${seq.length}).`)
    const def = aa ? seq.replace(/X/g, '').length : seq.replace(/[^acgt]/g, '').length
    if (aa ? def < 4 : def < 10) avisos.push(`${p}es más corta que el mínimo (${aa ? '4 aminoácidos' : '10 nucleótidos'}): no debería llevar número propio.`)
    const feats = [...q.getElementsByTagName('INSDFeature')]; const src = feats.find((f) => txt(f, 'INSDFeature_key') === 'source')
    if (!src) mal(`${p}falta la característica "source".`)
    else { const nombres = [...src.getElementsByTagName('INSDQualifier_name')].map((e) => e.textContent.trim())
      ;['organism', 'mol_type'].forEach((k) => { if (!nombres.includes(k)) mal(`${p}la característica "source" necesita el calificador "${k}".`) }) } })
  return { errores, avisos: avisos.slice(0, 15), info }
}
