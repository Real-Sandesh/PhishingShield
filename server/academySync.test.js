import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeAtomic, syncMetadata } from './academySync.js'

const a = { kind: 'quizzes', id: 'phishing-basics', time: 10, max: 10, score: 9 }
const b = { kind: 'scenarios', id: 'fake-job-offer', time: 11, max: 1, score: 1 }

test('overlapping syncs preserve both activities on insert and update conflicts', async () => {
  let record
  const store = {
    read: async () => record,
    async write(version, next) {
      if ((record?.version ?? 0) !== version) return false
      record = next
      return true
    },
  }
  await Promise.all([mergeAtomic(store, [a], false), mergeAtomic(store, [b], false)])
  assert.deepEqual(record.results, [b, a])
  await Promise.all([mergeAtomic(store, [{ ...a, time: 12 }], false), mergeAtomic(store, [b], false)])
  assert.equal(record.results.length, 2)
  assert.equal(record.results.find(row => row.id === a.id).time, 12)
  await Promise.all([mergeAtomic(store, [], true), assert.rejects(mergeAtomic(store, [a], false), /changed/)])
  assert.deepEqual(record.results, [])
})

test('same-process metadata writers re-read the latest cloud progress inside the queue', async () => {
  let saved = []
  const auth = {
    getUser: async () => ({ data: { user: { id: 'demo', user_metadata: { academy_v1: saved } } } }),
    async updateUser({ data }) { saved = data.academy_v1; return {} },
  }
  await Promise.all([syncMetadata(auth, 'demo', [a], false), syncMetadata(auth, 'demo', [b], false)])
  assert.deepEqual(saved, [b, a])
})
