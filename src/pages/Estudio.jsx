import React from 'react'
import { useLocal } from '../lib/store.jsx'
const K = ['Preparar', 'Pagar', 'Presentar', 'Notificarse']
const U = [['Ana Pérez', 'Administradora'], ['Luis Gómez', 'Asistente'], ['Marta Díaz', 'Contadora']]
export default function Estudio() {
  const [p, setP] = useLocal('perm', [[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 0, 0]])
  const tg = (i, j) => setP(p.map((a, x) => (x === i ? a.map((v, y) => (y === j ? 1 - v : v)) : a)))
  return (<div className="narrow stack"><h1>Estudio Ejemplo · usuarios</h1><div className="muted">Quien administra el estudio da de alta y baja a sus usuarios y define qué puede hacer cada uno.</div>
    {U.map(([n, r], i) => <section key={n} className="card stack"><div><b>{n}</b><div className="muted">{r}</div></div><div className="row wrap">{K.map((k, j) => <button key={k} className={'chip ' + (p[i][j] ? 'sel' : '')} onClick={() => tg(i, j)}>{p[i][j] ? '✓' : '+'} {k}</button>)}</div></section>)}
    <button className="btn">+ Invitar usuario por correo</button><div className="muted">Cada usuario ingresa con su ID Uruguay. Los poderes se controlan en el examen de forma de cada expediente.</div></div>)
}
