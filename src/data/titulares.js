// Titulares anteriores por contexto. En el sistema real se leen de IPAS (titulares de expedientes del usuario o del estudio).
const T = (titular, doc, email, dir) => ({ titular, doc, email, tel: '+598 2 000 0000', pais: 'Uruguay', dir, depto: 'Montevideo', cp: '11000' })
export const TITULARES_IPAS = {
  personal: [T('Ana Pérez', '1.234.567-8', 'ana@ejemplo.com.uy', 'Calle Ejemplo 100')],
  e1: [T('Ejemplo S.A.', '210000000018', 'contacto@ejemplo.com.uy', 'Calle Ejemplo 1234'), T('Cliente Uno S.R.L.', '210000000026', 'info@clienteuno.com.uy', 'Av. Ejemplo 500')],
  e2: [T('Norte Cliente S.A.', '210000000034', 'info@norte.com.uy', 'Calle Norte 20')],
}
