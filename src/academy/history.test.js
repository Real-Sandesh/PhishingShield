import test from 'node:test'
import assert from 'node:assert/strict'
import { changeReports, hideActivities, visibleActivities, scanTotals } from '../activityHistory.js'
import { readHistory, saveHistory } from '../components/detection/history.js'
import { summarize } from '../components/detection/riskSummary.js'

test('history visibility and dashboard totals are scoped to each local account', t => {
  const storage = new Map()
  const existing = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:key=>storage.get(key),
    setItem:(key,value)=>storage.set(key,value),
    removeItem:key=>storage.delete(key),
  }})
  t.after(()=>{
    if (existing) Object.defineProperty(globalThis,'localStorage',existing)
    else delete globalThis.localStorage
  })
  const row = {kind:'quizzes',id:'phishing-basics',time:15,score:6,max:10}
  const retry = {...row,time:16}
  assert.ok(hideActivities('a',[row]))
  assert.deepEqual(visibleActivities('a',[row,retry]),[retry])
  assert.deepEqual(visibleActivities('b',[row]),[row])
  const report = {...summarize('sms',['urgent','secrets','payment']),time:10}
  assert.ok(saveHistory('a',[report]))
  assert.ok(saveHistory('b',[report]))
  const original = scanTotals('a',readHistory('a'))
  assert.ok(changeReports('a',null,[report]))
  assert.deepEqual(readHistory('a'),[])
  assert.deepEqual(scanTotals('a',[]),original)
  assert.ok(changeReports('a',{...report,time:20}))
  assert.equal(scanTotals('a',readHistory('a')).count,2)
  assert.deepEqual(readHistory('b'),[report])
  assert.equal(scanTotals('b',readHistory('b')).count,1)
})
