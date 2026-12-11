// Validación del domicilio constituido: tiene que ser en Uruguay. Es texto libre, así que se valida por lo que dice:
// debe nombrar Uruguay o un departamento, y no puede terminar en el nombre de otro país.
const sin = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()
const DEPTOS = ['artigas', 'canelones', 'cerro largo', 'colonia', 'durazno', 'flores', 'florida', 'lavalleja', 'maldonado', 'montevideo', 'paysandu', 'rio negro', 'rivera', 'rocha', 'salto', 'san jose', 'soriano', 'tacuarembo', 'treinta y tres']
const CIUDADES = ['punta del este', 'ciudad de la costa', 'las piedras', 'pando', 'melo', 'mercedes', 'fray bentos', 'minas', 'carmelo', 'nueva helvecia', 'rosario', 'young', 'trinidad', 'chuy', 'bella union']
const PAISES = ['argentina', 'brasil', 'brazil', 'chile', 'paraguay', 'bolivia', 'peru', 'colombia', 'venezuela', 'ecuador', 'mexico', 'espana', 'estados unidos', 'eeuu', 'usa', 'canada', 'francia', 'alemania', 'italia', 'portugal', 'reino unido', 'china', 'japon', 'panama', 'costa rica', 'cuba']
export const esUruguay = (txt) => {
  const t = sin(txt); if (!t) return false
  const partes = t.split(/[,;\-–/]/).map((x) => x.trim()).filter(Boolean)
  if (partes.slice(1).some((p) => PAISES.includes(p) || /^(republica )?(de )?(argentina|brasil|chile|paraguay)$/.test(p))) return false
  return /\buruguay\b/.test(t) || [...DEPTOS, ...CIUDADES].some((d) => new RegExp('\\b' + d + '\\b').test(t))
}
export const mismoDom = (a, b) => !!sin(a) && sin(a) === sin(b)
// Devuelve el mensaje de error, o '' si está bien.
export const errorDomUy = (txt, titular) => {
  if (!String(txt || '').trim()) return 'Falta el domicilio constituido en Uruguay.'
  if (!esUruguay(txt)) return 'El domicilio constituido tiene que ser en Uruguay: indicá el departamento o la localidad (por ejemplo, Rincón 400, Montevideo).'
  if (titular?.pais && sin(titular.pais) !== 'uruguay' && mismoDom(txt, titular.dir)) return 'Ese es el domicilio del titular, que está en el exterior. Cargá el del agente que firma, en Uruguay.'
  return ''
}
