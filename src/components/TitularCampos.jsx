import React from 'react'
import { Field } from './Wizard.jsx'
import TipoGenero from './Persona.jsx'
// Formulario único de datos de una persona (titular o cotitular): los mismos campos del formulario oficial, para todos por igual.
export const TITULAR_VACIO = { titular: '', doc: '', nac: '', email: '', tel: '', pais: '', dir: '', loc: '', depto: '', cp: '', tipoPersona: 'fisica', genero: '' }
export const CAMPOS_TITULAR = Object.keys(TITULAR_VACIO)
export default function TitularCampos({ v, up, principal, onCopiar }) {
  return (<>
    <Field label="Nombre o razón social" value={v.titular} onChange={up('titular')} /><Field label="Documento (RUT, cédula o pasaporte)" value={v.doc} onChange={up('doc')} />
    <TipoGenero tipo={v.tipoPersona} genero={v.genero} onTipo={up('tipoPersona')} onGenero={up('genero')} />
    <Field label="Nacionalidad o país de constitución" value={v.nac || ''} onChange={up('nac')} />
    <Field label="Dirección" value={v.dir} onChange={up('dir')} /><Field label="Localidad" value={v.loc || ''} onChange={up('loc')} />
    <div className="row"><Field label="Departamento o estado" value={v.depto} onChange={up('depto')} /><Field label="Cód. postal" value={v.cp} onChange={up('cp')} /></div>
    <Field label="País de residencia" value={v.pais} onChange={up('pais')} />
    <Field label="Correo electrónico" type="email" value={v.email} onChange={up('email')} /><Field label="Teléfono o fax" type="tel" value={v.tel} onChange={up('tel')} />
    {!principal && onCopiar && <button type="button" className="btn2 sm" onClick={onCopiar}>Copiar domicilio, país y contacto del titular principal</button>}
  </>)
}
