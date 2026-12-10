import { LangProvider } from './lib/i18n.jsx'
import Perfil from './pages/Perfil.jsx'
import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Provider } from './lib/store.jsx'
import Layout from './components/Layout.jsx'
import Ingreso from './pages/Ingreso.jsx'
import Inicio from './pages/Inicio.jsx'
import Mas from './pages/Mas.jsx'
import Nuevo from './pages/Nuevo.jsx'
import Marca from './pages/Marca.jsx'
import Patente from './pages/Patente.jsx'
import Software from './pages/Software.jsx'
import Escrito from './pages/Escrito.jsx'
import Carrito from './pages/Carrito.jsx'
import Confirmacion from './pages/Confirmacion.jsx'
import Avisos from './pages/Avisos.jsx'
import Plazos from './pages/Plazos.jsx'
import Plazo from './pages/Plazo.jsx'
import Expediente from './pages/Expediente.jsx'
import Estudio from './pages/Estudio.jsx'
import Enlaces from './pages/Enlaces.jsx'
import Admin from './pages/Admin.jsx'
import Pago from './pages/Pago.jsx'
export default function App() {
  return (<Provider><LangProvider><Routes><Route path="/admin/*" element={<Admin />} /><Route element={<Layout />}>
    <Route path="/" element={<Ingreso />} /><Route path="/inicio" element={<Inicio />} /><Route path="/nuevo" element={<Nuevo />} /><Route path="/mas" element={<Mas />} />
    <Route path="/marca" element={<Marca />} /><Route path="/patente" element={<Patente />} /><Route path="/software" element={<Software />} /><Route path="/escrito" element={<Escrito />} />
    <Route path="/perfil" element={<Perfil />} /><Route path="/carrito" element={<Carrito />} /><Route path="/pago" element={<Pago />} /><Route path="/confirmacion/:n" element={<Confirmacion />} /><Route path="/avisos" element={<Avisos />} />
    <Route path="/plazos" element={<Plazos />} /><Route path="/plazo/:id" element={<Plazo />} /><Route path="/expediente/:n" element={<Expediente />} /><Route path="/estudio" element={<Estudio />} /><Route path="/enlaces" element={<Enlaces />} />
    <Route path="*" element={<Navigate to="/" />} /></Route></Routes></LangProvider></Provider>)
}
