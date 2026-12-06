import React, { createContext, useContext, useEffect, useState } from 'react'
import { ENLACES } from '../data/enlaces.js'
const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d } catch { return d } }
export function useLocal(key, initial) {
  const [v, setV] = useState(() => read(key, initial))
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(v)) } catch {} }, [key, v])
  return [v, setV]
}
export const DRAFT_DIAS = 7
export const loadDraft = (k) => {
  const d = read('draft:' + k, null)
  if (!d) return null
  if (Date.now() - d.savedAt > DRAFT_DIAS * 86400000) { localStorage.removeItem('draft:' + k); return null }
  return d
}
export const saveDraft = (k, data, step) => { try { localStorage.setItem('draft:' + k, JSON.stringify({ data, step, savedAt: Date.now() })) } catch {} }
export const clearDraft = (k) => { try { localStorage.removeItem('draft:' + k) } catch {} }
const Ctx = createContext(null)
const EJEMPLOS = [
  { n: '000000', t: 'AURORA', k: 'Marca mixta', e: 'Vista de forma', p: '8/12' },
  { n: '000000', t: 'LUMEN', k: 'Marca denominativa', e: 'Concedida', p: '18/01/27' },
  { n: '000000', t: 'Gestor de turnos', k: 'Software', e: 'En examen de forma', p: '—' },
]
export function Provider({ children }) {
  const [cart, setCart] = useLocal('cart', [])
  const [exps, setExps] = useLocal('exps', EJEMPLOS)
  const [seq, setSeq] = useLocal('seq', 593706)
  const [enlaces, setEnlaces] = useLocal('enlaces_v2', ENLACES)
  const [audit, setAudit] = useLocal('audit', [])
  const log = (accion) => setAudit((a) => [{ t: new Date().toISOString(), u: 'funcionario.ejemplo', accion }, ...a].slice(0, 200))
  const addToCart = (item) => setCart((c) => [...c, { ...item, id: Date.now() + Math.random() }])
  const removeFromCart = (id) => setCart((c) => c.filter((x) => x.id !== id))
  const present = (items) => { // presenta y devuelve el número asignado
    const n = String(seq); setSeq(seq + 1)
    setExps((e) => [...items.map((i) => ({ n, t: i.nombre || i.t, k: i.tipo, e: 'Presentado', p: '—' })), ...e])
    return n
  }
  return <Ctx.Provider value={{ cart, addToCart, removeFromCart, clearCart: () => setCart([]), exps, present, enlaces, setEnlaces, audit, log }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
