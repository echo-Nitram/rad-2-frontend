import React, { createContext, useContext, useEffect } from 'react'
import { useLocal } from './store.jsx'
import { EN2, PAT } from './en.js'
// Diccionario ES -> EN. Lo que no está acá se muestra en español. Se amplía agregando pares.
const EN = {
  'Inicio': 'Home', 'Avisos': 'Notices', 'Plazos': 'Deadlines', 'Estudios': 'Firms', 'Perfil': 'Profile', 'Mi perfil': 'My profile',
  'Actuando como': 'Acting as', 'Lo que presentes queda a tu nombre.': 'Anything you file is under your name.', 'Lo que presentes queda a nombre del estudio.': 'Anything you file is under the firm\'s name.',
  'Enlaces de interés': 'Useful links', 'Ver todos': 'See all', 'Acceso funcionarios': 'Staff access', 'Maqueta con datos de ejemplo. No presenta trámites reales.': 'Mockup with sample data. It does not file real applications.',
  'Mis expedientes': 'My files', '+ Nueva presentación': '+ New filing', 'Seguir donde quedaste →': 'Continue where you left off →', 'Renovar →': 'Renew →',
  '¿Qué querés presentar?': 'What do you want to file?', 'Solicitud de marca': 'Trademark application', 'Denominativa, mixta o emblemática. Con asistente opcional.': 'Word, combined or figurative. Optional assistant.',
  'Patente o modelo de utilidad': 'Patent or utility model', 'Invenciones, modelos de utilidad y diseños industriales.': 'Inventions, utility models and industrial designs.',
  'Registro de software': 'Software registration', 'Trámite gratuito.': 'Free of charge.', 'Escrito sobre un expediente': 'Filing on an existing file', 'Renovaciones, transferencias, cambios de domicilio, respuestas y más.': 'Renewals, assignments, address changes, replies and more.',
  'Siguiente': 'Next', 'Atrás': 'Back', 'Datos personales': 'Personal details', 'Nombre completo': 'Full name', 'Documento': 'ID number', 'Correo electrónico': 'Email', 'Teléfono': 'Phone', 'Domicilio': 'Address', 'País': 'Country',
  'Foto de perfil': 'Profile photo', 'Quitar foto': 'Remove photo', 'Guardar cambios': 'Save changes', 'Guardado ✓': 'Saved ✓', 'Elegí una imagen (JPG, PNG o WEBP).': 'Choose an image (JPG, PNG or WEBP).',
  'Tus datos se guardan en este navegador y se usan para precargar tus presentaciones.': 'Your details are saved in this browser and prefill your filings.',
  'Hola': 'Hello', 'Expedientes de': 'Files of', 'tu cuenta personal': 'your personal account', 'Personal': 'Personal',
  'Carrito': 'Cart', 'Idioma': 'Language', 'Revisá antes de pagar': 'Review before paying', 'Presentar': 'Submit',
}
Object.assign(EN, EN2)
const trad = (k) => { if (EN[k]) return EN[k]; for (const [re, r] of PAT) if (re.test(k)) return k.replace(re, r); return null }
// Traduce el texto ya dibujado en pantalla (formularios incluidos) por coincidencia exacta, sin tocar cada componente.
const orig = new WeakMap()
function traducirDom(lang) {
  const ATT = ['placeholder', 'aria-label', 'title']
  const salta = (n) => { const p = n.parentElement; return !p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.closest('[data-noi18n]') }
  const texto = (n) => { if (salta(n)) return; const o = orig.get(n); const cur = n.data
    if (lang !== 'en') { if (o && cur === o.tr) { n.data = o.src } orig.delete(n); return }
    const src = o && cur === o.tr ? o.src : cur; const k = src.trim(); const tr = trad(k)
    if (tr) { const out = src.replace(k, tr); if (out !== cur) { orig.set(n, { src, tr: out }); n.data = out } else orig.set(n, { src, tr: out }) } else orig.delete(n) }
  const attrs = (el) => { for (const a of ATT) { if (!el.hasAttribute?.(a)) continue; const key = 'data-es-' + a; const cur = el.getAttribute(a); const es = el.getAttribute(key)
      if (lang !== 'en') { if (es !== null) { if (cur === trad(es)) el.setAttribute(a, es); el.removeAttribute(key) } continue }
      const src = es !== null && cur === trad(es) ? es : cur; if (trad(src)) { el.setAttribute(key, src); if (cur !== trad(src)) el.setAttribute(a, trad(src)) } else if (es !== null) el.removeAttribute(key) } }
  const recorre = (raiz) => { const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) texto(n); if (raiz.nodeType === 1) { attrs(raiz); raiz.querySelectorAll('[placeholder],[aria-label],[title]').forEach(attrs) } }
  recorre(document.body)
  if (lang !== 'en') return () => {}
  const mo = new MutationObserver((ms) => { mo.disconnect(); for (const m of ms) { if (m.type === 'characterData') texto(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach((x) => { if (x.nodeType === 3) texto(x); else if (x.nodeType === 1) recorre(x) }) } mo.observe(document.body, OPC) })
  const OPC = { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATT }
  mo.observe(document.body, OPC)
  return () => mo.disconnect()
}
const Ctx = createContext({ lang: 'es', setLang: () => {}, t: (s) => s })
export function LangProvider({ children }) {
  const [lang, setLang] = useLocal('lang', 'es')
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  useEffect(() => traducirDom(lang), [lang])
  const t = (s) => (lang === 'en' ? EN[s] ?? s : s)
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}
export const useLang = () => useContext(Ctx)
