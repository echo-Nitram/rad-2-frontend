export async function leerPdf(f, maxPag = 60) { const pdfjs = await import('pdfjs-dist'); const w = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default; pdfjs.GlobalWorkerOptions.workerSrc = w
  const doc = await pdfjs.getDocument({ data: await f.arrayBuffer() }).promise; let out = ''
  for (let i = 1; i <= Math.min(doc.numPages, maxPag) && out.length < 60000; i++) { const pg = await doc.getPage(i); out += (await pg.getTextContent()).items.map((x) => x.str).join(' ') + '\n' }
  return out.replace(/[ \t]+/g, ' ').trim() }
