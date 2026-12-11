import React from 'react'
// Insignia de estado con color y texto (el color nunca es la única señal).
export const estadoClase = (e = '') => /conced|acredit|registrad|vigente|operativo/i.test(e) ? 'ok' : /denegad|rechaz|cancelad|anulad|nul|caído|vencid|desist|desestim/i.test(e) ? 'danger' : /vista|observ|requer|plazo|demora|abandon|sin abrir|diferencia/i.test(e) ? 'warn' : /examen|publicad|oposic|asign/i.test(e) ? 'proc' : 'info'
export default function Estado({ e }) { return <span className={'bdg ' + estadoClase(e)}>{e}</span> }
