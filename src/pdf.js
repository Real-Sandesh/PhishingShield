import { PDFDocument } from 'pdf-lib'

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
    ctx.fillText('PhishingShield',certificate ? w/2 : 46,certificate ? 90 : 60)
    y = certificate ? 165 : 102
  }
  async function finish() {
    const image = await doc.embedPng(canvas.toDataURL())
    doc.addPage([w,h]).drawImage(image,{width:w,height:h})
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
      ctx.fillText(line,certificate ? w/2 : 46,y,w-92)
      y += size*1.6
    }
    y += certificate ? 24 : 11
  }
  await finish()
  return doc.save()
}
