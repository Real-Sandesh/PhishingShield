import { useState } from 'react'
import { Download } from 'lucide-react'
import { tr } from './i18n'

export default function PdfButton({ certificate, lines }) {
  const [state, set] = useState('')
  async function download() {
    set('busy')
    try {
      const { createPdf } = await import('./pdf')
      const bytes = await createPdf(lines, certificate)
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
      a.download = certificate ? 'Academy-certificate.pdf' : 'PhishingShield-report.pdf'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
      set('')
    } catch { set('error') }
  }
  return <>
    <button className="secondary" disabled={state === 'busy'} onClick={download}>
      <Download size={16} aria-hidden="true" />
      {tr(state === 'busy' ? 'Preparing PDF…' : certificate ? 'Download certificate' : 'Download PDF')}
    </button>
    {state === 'error' && <p role="alert">{tr('Could not create PDF. Try again.')}</p>}
  </>
}
