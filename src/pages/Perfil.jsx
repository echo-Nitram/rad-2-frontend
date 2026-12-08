import React, { useState } from 'react'
import { useStore, reiniciarDatosPrueba } from '../lib/store.jsx'
import { useLang } from '../lib/i18n.jsx'
import { Field } from '../components/Wizard.jsx'
import TipoGenero from '../components/Persona.jsx'
// Reduce la foto a 256 px y la guarda como JPEG (dataURL) para no llenar el almacenamiento.
const reducir = (file) => new Promise((ok, no) => { const img = new Image(); const u = URL.createObjectURL(file)
  img.onload = () => { const l = 256, k = Math.min(1, l / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)) }
  img.onerror = () => { URL.revokeObjectURL(u); no(new Error('imagen')) }; img.src = u })
export default function Perfil() {
  const { perfil, setPerfil, miAgente } = useStore(); const { t } = useLang()
  const [f, setF] = useState(perfil); const [msg, setMsg] = useState(''); const [rst, setRst] = useState(false); const [err, setErr] = useState('')
  const set = (k) => (v) => { setF({ ...f, [k]: v }); setMsg('') }
  const foto = async (e) => { const a = e.target.files[0]; e.target.value = ''; if (!a) return; if (!/^image\/(jpeg|png|webp)$/.test(a.type)) { setErr(t('Elegí una imagen (JPG, PNG o WEBP).')); return } setErr(''); try { set('foto')(await reducir(a)) } catch { setErr(t('Elegí una imagen (JPG, PNG o WEBP).')) } }
  const ini = (f.nombre || '?').trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase()
  return (<div className="narrow stack"><h1>{t('Mi perfil')}</h1>
    <div className="row" style={{ alignItems: 'center', gap: 16 }}>
      {f.foto ? <img src={f.foto} alt={t('Foto de perfil')} data-t="avatar" style={{ width: 88, height: 88, borderRadius: '50%', objectFit: 'cover', border: '1px solid #d5dbe5' }} /> : <div aria-hidden="true" style={{ width: 88, height: 88, borderRadius: '50%', background: '#dbe7ff', display: 'grid', placeItems: 'center', fontSize: 28, fontWeight: 700 }}>{ini}</div>}
      <div className="stack"><label className="lbl">{t('Foto de perfil')}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={foto} /></label>{f.foto && <button className="btnlink" onClick={() => set('foto')('')}>{t('Quitar foto')}</button>}</div></div>
    {err && <div className="warn small">{err}</div>}
    <div className="card stack"><b>{t('Datos personales')}</b>
      <Field label={t('Nombre completo')} value={f.nombre} onChange={set('nombre')} /><Field label={t('Documento')} value={f.doc} onChange={set('doc')} /><Field label={t('Correo electrónico')} value={f.email} onChange={set('email')} /><Field label={t('Teléfono')} value={f.tel} onChange={set('tel')} /><Field label={t('Domicilio')} value={f.dir} onChange={set('dir')} /><Field label={t('País')} value={f.pais} onChange={set('pais')} />
      <Field label={t('Nacionalidad')} value={f.nac || ''} onChange={set('nac')} /><Field label={t('Localidad')} value={f.loc || ''} onChange={set('loc')} /><div className="row"><Field label={t('Departamento o estado')} value={f.estado || ''} onChange={set('estado')} /><Field label={t('Cód. postal')} value={f.cp || ''} onChange={set('cp')} /></div>
      <TipoGenero sinTipo genero={f.genero} onGenero={set('genero')} />
      <div className="soft stack"><b>{t('Agente de la propiedad industrial')}</b>{miAgente ? <div className="ok small">Número de agente: <b>{miAgente.num}</b>. Lo asignó la DNPI y figura como tu representante cuando presentás por otros.</div> : <div className="muted small">No tenés número de agente. Podés representar a un titular con carta poder, sin código de agente. El número lo asigna la DNPI por trámite administrativo y lo carga el administrador.</div>}</div></div>
    <div className="muted small">{t('Tus datos se guardan en este navegador y se usan para precargar tus presentaciones.')}</div>
    <button className="btn" onClick={() => { setPerfil(f); setMsg(t('Guardado ✓')) }}>{t('Guardar cambios')}</button>{msg && <div className="ok small" role="status">{msg}</div>}
    <section className="card stack"><h2>Datos de prueba</h2><div className="muted small">Borra los expedientes, el carrito, los avisos, los borradores y los archivos guardados en este navegador, y vuelve a cargar los ejemplos. Tu perfil y el idioma se mantienen.</div>
      {!rst ? <button className="btn2" onClick={() => setRst(true)}>Restablecer datos de prueba</button> : <div className="row wrap"><button className="btn" style={{ width: 'auto' }} onClick={() => { reiniciarDatosPrueba(); window.location.assign('/inicio') }}>Sí, borrar y volver a cargar</button><button className="btn2" style={{ width: 'auto' }} onClick={() => setRst(false)}>Cancelar</button></div>}</section></div>)
}
