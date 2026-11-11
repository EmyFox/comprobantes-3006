// Verifica que el PDF de solicitud siempre sea UNA sola hoja, con cualquier
// cantidad de texto razonable, y que los casos imposibles fallen de forma clara
// en lugar de crear otra página o perder información.
//
// Uso: npm run check:pdf

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import { createVoucherPdf } from '../src/lib/pdf.js'

async function makeVoucherPdf(pages = 1) {
  const doc = await PDFDocument.create()
  const font = await doc.embedFont(StandardFonts.Helvetica)

  for (let index = 0; index < pages; index += 1) {
    const page = doc.addPage([420, 595])
    page.drawText(`COMPROBANTE BANCARIO PAGINA ${index + 1}`, {
      x: 40,
      y: 520,
      size: 13,
      font,
      color: rgb(0, 0, 0),
    })
    page.drawRectangle({ x: 40, y: 60, width: 340, height: 420, borderColor: rgb(0, 0, 0), borderWidth: 1 })
  }

  return new Uint8Array(await doc.save())
}

function asFile(bytes, name = 'comprobante.pdf', type = 'application/pdf') {
  return {
    name,
    type,
    size: bytes.length,
    arrayBuffer: async () => bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
  }
}

const LONG =
  'MATERIA CON UN NOMBRE EXTREMADAMENTE LARGO PARA COMPROBAR QUE EL AJUSTE AUTOMATICO DEL TEXTO NUNCA DESBORDA NI CREA UNA SEGUNDA HOJA '

function makeExams(count, length = 90) {
  return Array.from({ length: count }, (_, index) => ({
    number: String(index + 1),
    name: (`${LONG}${index + 1} `.repeat(10)).slice(0, length),
  }))
}

const base = { matricula: '263084512739', etapa: '2609B', oficina: '3006' }

const cases = [
  { label: 'sin materias', exams: [], name: 'Ana Ruiz' },
  { label: '1 materia', exams: makeExams(1, 40), name: 'Ana Ruiz' },
  { label: '2 tipicas', exams: makeExams(2, 40), name: 'Mariana López Hernández' },
  { label: '6 materias', exams: makeExams(6, 70), name: 'Carlos Ramírez' },
  { label: '10 materias', exams: makeExams(10, 90), name: 'Carlos Ramírez' },
  { label: '15 materias', exams: makeExams(15, 90), name: 'Carlos Ramírez' },
  { label: '22 reales', exams: makeExams(22, 70), name: 'Luis Fernando Cruz' },
  { label: '30 largas', exams: makeExams(30, 110), name: 'Luis Fernando Cruz' },
  { label: '40 largas', exams: makeExams(40, 150), name: 'Luis Fernando Cruz' },
  { label: '60 largas', exams: makeExams(60, 150), name: 'Luis Fernando Cruz' },
  { label: '80 largas', exams: makeExams(80, 150), name: 'Luis Fernando Cruz' },
  { label: '100 largas', exams: makeExams(100, 150), name: 'Luis Fernando Cruz' },
  { label: '140 largas', exams: makeExams(140, 150), name: 'Luis Fernando Cruz' },
  { label: 'nombre 1000 letras', exams: makeExams(2, 40), name: 'X'.repeat(1000) },
  { label: 'nombre 300 con espacios', exams: makeExams(2, 40), name: 'MARÍA '.repeat(60).trim() },
  { label: 'matricula 1000 digitos', exams: makeExams(2, 40), name: 'Luis Cruz', matricula: '1'.repeat(1000) },
  { label: 'etapa 1000 letras', exams: makeExams(2, 40), name: 'Luis Cruz', etapa: 'ETAPA '.repeat(166).trim() },
  { label: 'materia 2000 letras', exams: [{ number: '4', name: 'W'.repeat(2000) }], name: 'Luis Cruz' },
  {
    label: 'acentos y simbolos',
    exams: [{ number: '1', name: 'ÁLGEBRA € — “PRUEBA” • 漢字 emoji 😀' }],
    name: 'ÁNGELES MUÑOZ IBÁÑEZ',
    etapa: '2609-B',
  },
  {
    label: 'sin numero de materia',
    exams: [{ number: '', name: 'MATERIA LIBRE UNO' }, { number: '', name: 'MATERIA LIBRE DOS' }],
    name: 'Pedro Sánchez',
  },
  {
    label: 'todo largo',
    exams: makeExams(22, 160),
    name: 'MARÍA DE LOS ÁNGELES FERNANDA DEL CARMEN RODRÍGUEZ DE LA CRUZ Y VILLANUEVA',
    etapa: 'ETAPA EXTRAORDINARIA 2609-B SEDE TUXPAN TURNO VESPERTINO',
  },
]

let failures = 0

const singleVoucher = asFile(await makeVoucherPdf(1))

for (const testCase of cases) {
  try {
    const result = await createVoucherPdf({ voucherFile: singleVoucher, ...base, ...testCase })
    const doc = await PDFDocument.load(result.bytes)
    const page = doc.getPage(0)
    const { width, height } = page.getSize()

    const ok = doc.getPageCount() === 1 && width === 612 && height === 792
    console.log(
      `${ok ? 'OK  ' : 'FALLA'} ${testCase.label.padEnd(26)} paginas=${doc.getPageCount()} ${width}x${height} ${(result.bytes.length / 1024).toFixed(1)} KB`,
    )
    if (!ok) failures += 1
  } catch (error) {
    console.log(`FALLA ${testCase.label.padEnd(26)} excepcion: ${error.message}`)
    failures += 1
  }
}

// A partir de cierto volumen absurdo ya no es posible una hoja legible:
// debe fallar con un error claro, nunca crear una segunda página.
try {
  const tooLong = { ...base, name: 'Luis Cruz', exams: makeExams(170, 150) }
  await createVoucherPdf({ voucherFile: singleVoucher, ...tooLong })
  console.log('FALLA contenido imposible: genero PDF en vez de avisar')
  failures += 1
} catch (error) {
  const ok = error.message === 'CONTENT_TOO_LONG'
  console.log(`${ok ? 'OK  ' : 'FALLA'} contenido imposible -> ${error.message}`)
  if (!ok) failures += 1
}

// PDF de comprobante con varias hojas: se rechaza para no perder información.
try {
  await createVoucherPdf({ voucherFile: asFile(await makeVoucherPdf(2)), ...base, ...cases[2] })
  console.log('FALLA comprobante de 2 paginas: se acepto')
  failures += 1
} catch (error) {
  const ok = error.message === 'PDF_MULTIPLE_PAGES'
  console.log(`${ok ? 'OK  ' : 'FALLA'} comprobante de 2 paginas -> ${error.message}`)
  if (!ok) failures += 1
}

// PDF ilegible.
try {
  await createVoucherPdf({ voucherFile: asFile(new Uint8Array([1, 2, 3, 4])), ...base, ...cases[2] })
  console.log('FALLA PDF corrupto: se acepto')
  failures += 1
} catch (error) {
  const ok = error.message === 'PDF_UNREADABLE'
  console.log(`${ok ? 'OK  ' : 'FALLA'} PDF corrupto -> ${error.message}`)
  if (!ok) failures += 1
}

console.log(failures ? `\n${failures} fallo(s)` : '\nTodo OK: una sola hoja en todos los casos posibles.')
process.exit(failures ? 1 : 0)
