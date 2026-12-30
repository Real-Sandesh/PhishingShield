import { PDFDocument, PDFName, PDFString, PDFHexString, beginText, endText, setTextRenderingMode,
  TextRenderingMode, setFontAndSize, setTextMatrix, showText } from 'pdf-lib'

// Canvas handles shaping. A non-painting text layer in the same reading order
// maps each glyph back to its original Unicode string, including surrogate pairs.
function textLayer(doc, lines, ctx) {
  const context = doc.context
  const register = object => context.register(context.obj(object))
  const hex = n => n.toString(16).padStart(4, '0')
  const chars = [...new Set(['PhishingShield ', ...lines].join(''))]
  const ids = new Map(chars.map((c, i) => [c, hex(i + 1)]))
  const entries = chars.map(c => '<' + ids.get(c) + '> <' +
    c.split('').map(unit => hex(unit.charCodeAt(0))).join('') + '>')
  const map = ['/CIDInit /ProcSet findresource begin', '12 dict begin', 'begincmap',
    '/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def',
    '/CMapName /ShieldUnicode def', '/CMapType 2 def',
    '1 begincodespacerange', '<0000> <FFFF>', 'endcodespacerange']
  while (entries.length) {
    const group = entries.splice(0, 100)
    map.push(group.length + ' beginbfchar', ...group, 'endbfchar')
  }
  map.push('endcmap', 'CMapName currentdict /CMap defineresource pop', 'end', 'end')
  const widths = chars.map(c => Math.round(ctx.measureText(c).width * 10))
  const descriptor = register({ Type: 'FontDescriptor', FontName: 'Arial', Flags: 32,
    FontBBox: [-500, -300, 1500, 1100], ItalicAngle: 0, Ascent: 950, Descent: -250,
    CapHeight: 740, StemV: 80 })
  const cid = register({ Type: 'Font', Subtype: 'CIDFontType2', BaseFont: 'Arial',
    CIDSystemInfo: { Registry: PDFString.of('Adobe'), Ordering: PDFString.of('Identity'), Supplement: 0 },
    FontDescriptor: descriptor, CIDToGIDMap: 'Identity', W: [1, widths] })
  const font = register({ Type: 'Font', Subtype: 'Type0', BaseFont: 'Arial',
    Encoding: 'Identity-H', DescendantFonts: [cid],
    ToUnicode: context.register(context.flateStream(map.join('\n'))) })
  const name = PDFName.of('TextLayer')
  return (page, rows) => {
    page.node.setFontDictionary(name, font)
    page.pushOperators(beginText(), setTextRenderingMode(TextRenderingMode.Invisible))
    for (const { text, size, x, y, width } of rows) {
      const codes = [...text].map(c => ids.get(c))
      const advance = codes.reduce((sum, code) => sum + widths[parseInt(code, 16) - 1], 0) * size / 1000
      if (!advance) continue
      page.pushOperators(setFontAndSize(name, size), setTextMatrix(width / advance, 0, 0, 1, x, y),
        showText(PDFHexString.of(codes.join(''))))
    }
    page.pushOperators(endText())
  }
}

// Let the browser shape Devanagari and mixed-script text using the bundled fonts.
export async function createPdf(lines, certificate) {
  const doc = await PDFDocument.create()
  doc.setTitle('PhishingShield · ' + lines[0])
  const canvas = document.createElement('canvas')
  const [w,h] = certificate ? [842,595] : [595,842]
  canvas.width = w * 2
  canvas.height = h * 2
  const ctx = canvas.getContext('2d')
  ctx.scale(2,2)
  const family = 'Inter, "Noto Sans Devanagari", sans-serif'
  await Promise.all([400,600].map(n => document.fonts.load(n+' 16px '+family,'Academy नेपाल')))
  ctx.font = '400 100px ' + family
  const addText = textLayer(doc, lines, ctx)
  doc.setLanguage(document.documentElement.lang || 'en')
  const rows = []
  function draw(text, size, y) {
    const width = Math.min(ctx.measureText(text).width, w - 92)
    ctx.fillText(text, certificate ? w / 2 : 46, y, w - 92)
    rows.push({ text, size, x: certificate ? (w - width) / 2 : 46, y: h - y, width })
  }
  let y
  function start() {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0,0,w,h)
    ctx.strokeStyle = '#244dc2'
    ctx.lineWidth = 2
    ctx.strokeRect(20,20,w-40,h-40)
    ctx.textAlign = certificate ? 'center' : 'left'
    ctx.fillStyle = '#244dc2'
    ctx.font = '600 16px '+family
    draw('PhishingShield', 16, certificate ? 90 : 60)
    y = certificate ? 165 : 102
  }
  async function finish() {
    const image = await doc.embedPng(canvas.toDataURL())
    const page = doc.addPage([w,h])
    page.drawImage(image,{width:w,height:h})
    addText(page, rows)
    rows.length = 0
  }
  start()
  for (const [i,text] of lines.entries()) {
    const size = certificate ? [32,24,16,14][i] || 14 : i === 0 ? 21 : 12
    ctx.font = (i < 2 ? '600 ' : '400 ')+size+'px '+family
    const wrapped = []
    let current = ''
    for (const word of text.split(/\s+/)) {
      if (current && ctx.measureText(current+' '+word).width > w-96) {
        wrapped.push(current)
        current = ''
      }
      current += (current ? ' ' : '')+word
    }
    wrapped.push(current)
    for(const line of wrapped) {
      if(y > h-48) {
        const font = ctx.font
        await finish()
        start()
        ctx.font = font
      }
      ctx.fillStyle = i === 1 ? '#174bb5' : '#14223d'
      draw(line, size, y)
      y += size*1.6
    }
    y += certificate ? 24 : 11
  }
  await finish()
  return doc.save()
}
