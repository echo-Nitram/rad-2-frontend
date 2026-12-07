// Puente entre las pantallas y el asistente global: cada pantalla dice en qué paso está y qué acciones ofrece.
import { useEffect, useSyncExternalStore } from 'react'
let reg = { paso: '', actions: [], onClase: null }; let ver = 0; const subs = new Set()
const emit = () => { ver++; subs.forEach((f) => f()) }
export const getReg = () => reg
export const useReg = () => { useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => ver); return reg }
export function usePaso(paso) { useEffect(() => { reg = { ...reg, paso }; emit(); return () => { reg = { ...reg, paso: '' }; emit() } }, [paso]) }
export function useAcciones(cfg) { const k = (cfg.actions || []).map((a) => a.label).join('|')
  useEffect(() => { reg = { ...reg, actions: cfg.actions || [], onClase: cfg.onClase || null }; emit(); return () => { reg = { ...reg, actions: [], onClase: null }; emit() } }, [k])
  reg.actions = cfg.actions || reg.actions; reg.onClase = cfg.onClase || reg.onClase }

// ── Agente: el asistente completa campos y navega usando lo que cada pantalla registra ──
// cfg = { pantalla, pasos: [nombres], paso: nombre actual, irPaso(x), campos: { clave: { d: descripción, v: valor actual, set(v), valores?: [permitidos] } }, clase?(a) }
let ag = null
export const getAgente = () => ag
export function useAgente(cfg) {
  ag = cfg
  useEffect(() => { const p = cfg.pantalla; emit(); return () => { if (ag && ag.pantalla === p) { ag = null; emit() } } }, [cfg.pantalla])
}
