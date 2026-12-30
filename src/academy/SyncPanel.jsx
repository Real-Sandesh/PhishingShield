import { useEffect, useRef, useState } from 'react'
import { tr } from '../i18n'
import { snapshot, mergeProgress } from './sync'

export default function SyncPanel({ owner, rows, update }) {
  const [status,set] = useState('')
  const active = useRef(true)
  useEffect(() => {
    active.current = true
    return () => { active.current = false }
  },[])
  async function sync(clear) {
    if (clear && !window.confirm(tr('Remove the cloud copy? Local results will stay on your devices.'))) return
    set('Working…')
    try {
      const response = await fetch('/api/auth/progress',{
        method:'POST', redirect:'error', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({owner,clear,rows:clear ? [] : snapshot(rows)}),
        signal:AbortSignal.timeout(15000)
      })
      if (!response.ok) throw Error()
      const result = await response.json()
      if (result.owner !== owner || !Array.isArray(result.rows)) throw Error()
      if (!active.current) return
      if (!clear) {
        const saved = await update(current => {
          if (!active.current || JSON.stringify(current) !== JSON.stringify(rows)) return null
          return mergeProgress(current, result.rows)
        })
        if (!active.current) return
        if (saved !== 'saved') {
          set(saved === 'failed' ? 'Could not save synced results locally. Retry sync.' : 'Progress changed. Retry sync.')
          return
        }
      }
      set(clear ? 'Cloud copy removed.' : 'Progress synced.')
    } catch { if (active.current) set('Sync failed. Check your connection and sign-in.') }
  }
  return <section className="syncPanel">
    <h2>{tr('Sync Academy progress')}</h2>
    <p>{tr('Sync on each device to merge the latest quiz scores and scenario results. Scans and drafts stay local. Clearing local data keeps the cloud copy.')}</p>
    <div className="actions">
      <button className="secondary" disabled={status==='Working…'} onClick={()=>sync(false)}>{tr('Sync now')}</button>
      <button className="quiet" disabled={status==='Working…'} onClick={()=>sync(true)}>{tr('Remove cloud copy')}</button>
    </div>
    <p role="status">{tr(status)}</p>
  </section>
}
