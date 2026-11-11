import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

// Una sola hoja, siempre. Todo el contenido (texto + comprobante) se mide antes
// de dibujar: primero en una columna junto al comprobante; si no cabe, el
// comprobante se angosta y el texto pasa a 2 o 3 columnas. Nunca se agrega una
// segunda página y nunca se recorta información.
const PAGE_WIDTH = 612
const PAGE_HEIGHT = 792
const MARGIN = 40
const GAP = 16
const HEADER_HEIGHT = 50
const FOOTER_HEIGHT = 18
const CONTENT_TOP = PAGE_HEIGHT - MARGIN - HEADER_HEIGHT
const CONTENT_BOTTOM = MARGIN + FOOTER_HEIGHT
const CONTENT_HEIGHT = CONTENT_TOP - CONTENT_BOTTOM
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2
const COLUMN_GAP = 12

// Estándar: texto en una columna, comprobante grande.
const IMAGE_FRACTIONS = [0.46, 0.42, 0.38, 0.34, 0.30, 0.26, 0.22]
const FONT_SIZES = [11, 10.5, 10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5]

// Compacto: comprobante angosto y texto a 2 o 3 columnas.
const COMPACT_ATTEMPTS = [
  { imageWidth: 150, columns: 2, sizes: [7, 6.6, 6.2, 5.8, 5.4, 5, 4.6, 4.2, 3.8, 3.4, 3] },
  { imageWidth: 122, columns: 3, sizes: [6, 5.6, 5.2, 4.8, 4.4, 4, 3.6, 3.2, 2.8, 2.5] },
]

const MAX_IMAGE_SIDE = 2400
const IMAGE_QUALITY = 0.9

const COLOR = {
  ink: rgb(0.09, 0.1, 0.11),
  muted: rgb(0.45, 0.48, 0.53),
  rule: rgb(0.86, 0.87, 0.89),
  frame: rgb(0.8, 0.81, 0.83),
  panel: rgb(0.988, 0.988, 0.99),
  accent: rgb(0.6078, 0.1333, 0.2784),
}

function upper(text = '') {
  return sanitize(text).toLocaleUpperCase('es-MX')
}

// WinAnsi (Helvetica estándar) no soporta emoji ni símbolos raros: se limpian
// para que el PDF nunca falle por un carácter inesperado.
function sanitize(value = '') {
  return String(value ?? '')
    .normalize('NFC')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/[^\x20-\x7E\u00A0-\u00FF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026\u20AC]/g, '?')
    .replace(/\s+/g, ' ')
    .trim()
}

function round1(value) {
  return Math.round(value * 10) / 10
}

function safeFileName(value = 'baucher') {
  return (
    value
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^A-Za-z0-9 _-]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .slice(0, 80) || 'baucher'
  )
}

function isPdfFile(file) {
  return file.type === 'application/pdf' || file.name?.toLowerCase().endsWith('.pdf')
}

/**
 * Corta el texto en líneas que quepan en maxWidth. Si una palabra sola es más
 * ancha que la columna (matrícula larga, una URL, texto pegado) se parte por
 * caracteres: así nunca se sale del área ni empuja el comprobante.
 */
function wrapText(text, font, size, maxWidth) {
  const clean = String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!clean) return ['']

  const limit = Math.max(maxWidth, size * 2)
  const widthOf = (value) => font.widthOfTextAtSize(value, size)
  const lines = []
  let line = ''

  for (let token of clean.split(' ')) {
    while (token && widthOf(token) > limit) {
      let cut = token.length
      while (cut > 1 && widthOf(token.slice(0, cut)) > limit) cut -= 1
      const head = token.slice(0, cut)
      if (line) {
        lines.push(line)
        line = ''
      }
      lines.push(head)
      token = token.slice(cut)
    }

    if (!token) continue

    const candidate = line ? `${line} ${token}` : token
    if (widthOf(candidate) <= limit) {
      line = candidate
    } else {
      if (line) lines.push(line)
      line = token
    }
  }

  if (line) lines.push(line)
  return lines.length ? lines : ['']
}

/** Convierte campos y materias en bloques medibles con el ancho de columna dado. */
function buildBlocks({ fields, exams, size, width, bold, normal }) {
  const lineHeight = round1(size * 1.3)

  const labelWidth = Math.max(...fields.map((field) => bold.widthOfTextAtSize(field.label, size)))
  const fieldIndent = Math.min(width * 0.42, labelWidth + 8)
  const fieldValueWidth = Math.max(width - fieldIndent, size * 8)
  const fieldGap = Math.max(3.5, size * 0.45)

  const blocks = fields.map((field) => ({
    kind: 'field',
    label: field.label,
    indent: fieldIndent,
    lines: wrapText(field.value, normal, size, fieldValueWidth),
    spaceBefore: 0,
    spaceAfter: fieldGap,
  }))

  if (exams.length) {
    const labels = exams.map((exam) => (exam.number ? `NÚMERO ${exam.number}:` : 'MATERIA:'))
    const examIndent = Math.min(
      width * 0.46,
      Math.max(0, ...labels.map((label) => bold.widthOfTextAtSize(label, size))) + 8,
    )
    const examValueWidth = Math.max(width - examIndent, size * 8)
    const examGap = Math.max(3.5, size * 0.45)

    blocks.push({
      kind: 'heading',
      label: 'EXAMEN A SOLICITAR:',
      indent: 0,
      lines: ['EXAMEN A SOLICITAR:'],
      spaceBefore: Math.max(8, size * 1.25),
      spaceAfter: Math.max(4, size * 0.5),
    })

    exams.forEach((exam, index) => {
      blocks.push({
        kind: 'exam',
        label: labels[index],
        indent: examIndent,
        lines: wrapText(exam.name, normal, size, examValueWidth),
        spaceBefore: 0,
        spaceAfter: examGap,
      })
    })
  }

  return { blocks, lineHeight }
}

/** Simula el flujo por columnas y dice si todo cabe sin desbordar. */
function flowFits(blocks, lineHeight, columns) {
  let column = 0
  let used = 0

  for (const block of blocks) {
    const height = block.lines.length * lineHeight
    if (height > CONTENT_HEIGHT) return false

    let need = block.spaceBefore + height + block.spaceAfter

    if (used > 0 && used + need > CONTENT_HEIGHT) {
      column += 1
      if (column >= columns) return false
      used = 0
      need = height + block.spaceAfter
    }

    if (used === 0 && need > CONTENT_HEIGHT) return false
    used += need
  }

  return true
}

/**
 * Elige la combinación más legible que quepa completa en la hoja:
 * 1) una columna con comprobante grande; 2) comprobante angosto + 2 columnas;
 * 3) comprobante mínimo + 3 columnas. Si ni así cabe, se aborta con un error
 * claro en lugar de crear otra página o dejar texto invisible.
 */
export function planLayout({ bold, normal, fields, exams }) {
  for (const size of FONT_SIZES) {
    for (const fraction of IMAGE_FRACTIONS) {
      const imageWidth = Math.round(CONTENT_WIDTH * fraction)
      const textWidth = CONTENT_WIDTH - imageWidth - GAP
      if (textWidth < 140) continue

      const { blocks, lineHeight } = buildBlocks({ fields, exams, size, width: textWidth, bold, normal })
      if (flowFits(blocks, lineHeight, 1)) {
        return {
          mode: 'standard',
          size,
          lineHeight,
          blocks,
          imageWidth,
          textWidth,
          columns: 1,
          columnWidth: textWidth,
        }
      }
    }
  }

  for (const attempt of COMPACT_ATTEMPTS) {
    const textWidth = CONTENT_WIDTH - attempt.imageWidth - GAP
    const columnWidth = (textWidth - (attempt.columns - 1) * COLUMN_GAP) / attempt.columns
    if (columnWidth < 88) continue

    for (const size of attempt.sizes) {
      const { blocks, lineHeight } = buildBlocks({
        fields,
        exams,
        size,
        width: columnWidth,
        bold,
        normal,
      })
      if (flowFits(blocks, lineHeight, attempt.columns)) {
        return {
          mode: 'compact',
          size,
          lineHeight,
          blocks,
          imageWidth: attempt.imageWidth,
          textWidth,
          columns: attempt.columns,
          columnWidth,
        }
      }
    }
  }

  throw new Error('CONTENT_TOO_LONG')
}

/** Normaliza cualquier imagen del navegador (JPEG, PNG, WEBP) a JPEG sin EXIF. */
async function fileToJpegBytes(file) {
  const source = await loadImageSource(file)

  try {
    const longest = Math.max(source.width, source.height)
    const scale = longest > MAX_IMAGE_SIDE ? MAX_IMAGE_SIDE / longest : 1
    const width = Math.max(1, Math.round(source.width * scale))
    const height = Math.max(1, Math.round(source.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')
    context.fillStyle = '#FFFFFF'
    context.fillRect(0, 0, width, height)
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = 'high'
    context.drawImage(source.element, 0, 0, width, height)

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => (result ? resolve(result) : reject(new Error('IMAGE_ENCODE_FAILED'))),
        'image/jpeg',
        IMAGE_QUALITY,
      )
    })

    return new Uint8Array(await blob.arrayBuffer())
  } finally {
    source.release?.()
  }
}

async function loadImageSource(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
      return {
        element: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        release: () => bitmap.close?.(),
      }
    } catch {
      // Safari viejo: se intenta con <img>, que también respeta la orientación.
    }
  }

  const url = URL.createObjectURL(file)
  const image = new Image()
  image.src = url

  try {
    await image.decode()
  } catch {
    URL.revokeObjectURL(url)
    throw new Error('IMAGE_UNREADABLE')
  }

  return {
    element: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    release: () => URL.revokeObjectURL(url),
  }
}

async function loadVoucherPdfPage(pdfDoc, file) {
  const bytes = await file.arrayBuffer()

  let source
  try {
    source = await PDFDocument.load(bytes, { ignoreEncryption: true })
  } catch {
    throw new Error('PDF_UNREADABLE')
  }

  const pages = source.getPages()
  if (!pages.length) throw new Error('PDF_UNREADABLE')
  if (pages.length > 1) throw new Error('PDF_MULTIPLE_PAGES')

  return pdfDoc.embedPage(pages[0])
}

function drawHeader(page, bold, normal) {
  const top = PAGE_HEIGHT - MARGIN

  page.drawText('OFICINA 3006', {
    x: MARGIN,
    y: top - 8,
    size: 8,
    font: bold,
    color: COLOR.accent,
  })

  page.drawText('BAUCHER DE PAGO', {
    x: MARGIN,
    y: top - 30,
    size: 17,
    font: bold,
    color: COLOR.ink,
  })

  const titleWidth = bold.widthOfTextAtSize('BAUCHER DE PAGO', 17)
  page.drawText('Solicitud de examen', {
    x: MARGIN + titleWidth + 10,
    y: top - 30,
    size: 9.5,
    font: normal,
    color: COLOR.muted,
  })

  page.drawLine({
    start: { x: MARGIN, y: top - 42 },
    end: { x: PAGE_WIDTH - MARGIN, y: top - 42 },
    thickness: 1,
    color: COLOR.rule,
  })
}

function drawFooter(page, normal) {
  const date = new Date().toLocaleDateString('es-MX')
  const text = `Generado el ${date} · Documento de una sola hoja · El comprobante se muestra completo`

  page.drawText(text, {
    x: MARGIN,
    y: MARGIN - 14,
    size: 7,
    font: normal,
    color: COLOR.muted,
  })
}

/** Dibuja los bloques en el orden exacto simulado por flowFits. */
function drawBlocks(page, plan, bold, normal) {
  let column = 0
  let y = CONTENT_TOP
  let fresh = true

  for (const block of plan.blocks) {
    const height = block.lines.length * plan.lineHeight
    const spaceBefore = fresh ? 0 : block.spaceBefore
    const need = spaceBefore + height + block.spaceAfter

    if (!fresh && y - need < CONTENT_BOTTOM) {
      column += 1
      y = CONTENT_TOP
      fresh = true
    }

    if (!fresh) y -= block.spaceBefore

    const x = MARGIN + column * (plan.columnWidth + COLUMN_GAP)

    if (block.kind === 'heading') {
      page.drawText(block.label, {
        x,
        y,
        size: plan.size,
        font: bold,
        color: COLOR.ink,
      })
    } else {
      page.drawText(block.label, {
        x,
        y,
        size: plan.size,
        font: bold,
        color: COLOR.ink,
      })

      block.lines.forEach((line, index) => {
        page.drawText(line, {
          x: x + block.indent,
          y: y - index * plan.lineHeight,
          size: plan.size,
          font: normal,
          color: COLOR.ink,
        })
      })
    }

    y -= height + block.spaceAfter
    fresh = false
  }
}

export async function createVoucherPdf({
  voucherFile,
  name,
  matricula,
  etapa,
  oficina,
  exams,
}) {
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([PAGE_WIDTH, PAGE_HEIGHT])

  const normal = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  const fields = [
    { label: 'NOMBRE:', value: upper(name) },
    { label: 'MATRÍCULA:', value: sanitize(matricula) },
    { label: 'ETAPA:', value: upper(etapa) },
    { label: 'OFICINA:', value: sanitize(oficina) },
  ]

  const cleanExams = (exams || [])
    .map((exam) => ({
      number: sanitize(exam?.number),
      name: upper(exam?.name),
    }))
    .filter((exam) => exam.name)

  const plan = planLayout({ bold, normal, fields, exams: cleanExams })

  const imageX = MARGIN + plan.textWidth + GAP
  const imageWidth = PAGE_WIDTH - MARGIN - imageX
  const imageTop = CONTENT_TOP
  const imageBottom = CONTENT_BOTTOM
  const imageHeight = imageTop - imageBottom

  let voucher = null
  if (isPdfFile(voucherFile)) {
    voucher = { page: await loadVoucherPdfPage(pdfDoc, voucherFile) }
  } else {
    const jpegBytes = await fileToJpegBytes(voucherFile)
    const embedded = await pdfDoc.embedJpg(jpegBytes)
    voucher = { image: embedded, width: embedded.width, height: embedded.height }
  }

  // Marco del comprobante (siempre presente, aunque la imagen sea extrema).
  page.drawRectangle({
    x: imageX,
    y: imageBottom,
    width: imageWidth,
    height: imageHeight,
    color: COLOR.panel,
    borderColor: COLOR.frame,
    borderWidth: 0.8,
  })

  page.drawText('COMPROBANTE DE PAGO', {
    x: imageX + 10,
    y: imageTop - 14,
    size: 7.5,
    font: bold,
    color: COLOR.muted,
  })

  const pad = 10
  const captionHeight = 18
  const areaX = imageX + pad
  const areaY = imageBottom + pad
  const areaWidth = imageWidth - pad * 2
  const areaHeight = imageHeight - captionHeight - pad * 2

  const sourceWidth = voucher.page?.width ?? voucher.width ?? 1
  const sourceHeight = voucher.page?.height ?? voucher.height ?? 1

  const fitScale = Math.min(areaWidth / sourceWidth, areaHeight / sourceHeight)
  const drawWidth = Math.max(1, sourceWidth * fitScale)
  const drawHeight = Math.max(1, sourceHeight * fitScale)
  const drawX = areaX + (areaWidth - drawWidth) / 2
  const drawY = areaY + areaHeight - drawHeight

  if (voucher.page) {
    page.drawPage(voucher.page, {
      x: drawX,
      y: drawY,
      width: drawWidth,
      height: drawHeight,
    })
  } else {
    page.drawImage(voucher.image, {
      x: drawX,
      y: drawY,
      width: drawWidth,
      height: drawHeight,
    })
  }

  drawHeader(page, bold, normal)
  drawBlocks(page, plan, bold, normal)
  drawFooter(page, normal)

  pdfDoc.setTitle(`Baucher de pago - ${sanitize(name)}`)
  pdfDoc.setAuthor('Oficina 3006')
  pdfDoc.setSubject('Solicitud de examen')
  pdfDoc.setCreator('Oficina 3006')

  const bytes = await pdfDoc.save()

  return {
    bytes,
    filename: `baucher_${safeFileName(name)}.pdf`,
  }
}

export function downloadPdf(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)
  link.click()
  link.remove()

  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
