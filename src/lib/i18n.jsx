import React, { createContext, useContext, useEffect } from 'react'
import { useLocal } from './store.jsx'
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
const Ctx = createContext({ lang: 'es', setLang: () => {}, t: (s) => s })
export function LangProvider({ children }) {
  const [lang, setLang] = useLocal('lang', 'es')
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  const t = (s) => (lang === 'en' ? EN[s] ?? s : s)
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>
}
export const useLang = () => useContext(Ctx)
