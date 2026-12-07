import React, { useState } from 'react'
import { useStore } from '../lib/store.jsx'
import { useLang } from '../lib/i18n.jsx'
import { Field } from '../components/Wizard.jsx'
import TipoGenero from '../components/Persona.jsx'
// Reduce la foto a 256 px y la guarda como JPEG (dataURL) para no llenar el almacenamiento.
const reducir = (file) => new Promise((ok, no) => { const img = new Image(); const u = URL.createObjectURL(file)
  img.onload = () => { const l = 256, k = Math.min(1, l / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.85)) }
  img.onerror = () => { URL.revokeObjectURL(u); no(new Error('imagen')) }; img.src = u })
export default function Perfil() {
  const { perfil, setPerfil } = useStore(); const { t } = useLang()
  const [f, setF] = useState(perfil); const [msg, setMsg] = useState(''); const [err, setErr] = useState('')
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
      <TipoGenero sinTipo genero={f.genero} onGenero={set('genero')} /></div>
    <div className="muted small">{t('Tus datos se guardan en este navegador y se usan para precargar tus presentaciones.')}</div>
    <button className="btn" onClick={() => { setPerfil(f); setMsg(t('Guardado ✓')) }}>{t('Guardar cambios')}</button>{msg && <div className="ok small" role="status">{msg}</div>}</div>)
}
