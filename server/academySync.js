import { snapshot } from '../src/academy/sync.js'

// Queue legacy metadata writes on the same server instance. Read inside the lock.
const pending = new Map()
export async function syncMetadata(auth, userId, rows, clear) {
  const prior = pending.get(userId) || Promise.resolve()
  const task = prior.catch(() => {}).then(async () => {
    const { data, error } = await auth.getUser()
    if (error || data.user?.id !== userId) throw Error('Session changed')
    const saved = data.user.user_metadata?.academy_v1
    const merged = clear ? [] : snapshot([...rows, ...(Array.isArray(saved) ? saved : [])])
    const result = await auth.updateUser({ data: { academy_v1: clear ? null : merged } })
    if (result.error) throw result.error
    return merged
  })
  pending.set(userId, task)
  try { return await task }
  finally { if (pending.get(userId) === task) pending.delete(userId) }
}

// Compare and swap across independent server instances. A clear advances the
// generation so a retry started before the clear cannot resurrect older data.
export async function mergeAtomic(store, rows, clear) {
  let generation
  for (let retry = 0; retry < 5; retry++) {
    const current = await store.read()
    const epoch = current?.generation ?? 0
    generation ??= epoch
    if (generation !== epoch) throw Error('Cloud copy changed')
    const previous = Array.isArray(current?.results) ? current.results : []
    const results = clear ? [] : snapshot([...rows, ...previous])
    const version = current?.version ?? 0
    if (await store.write(version, { results, version: version + 1, generation: clear ? epoch + 1 : epoch }))
      return results
  }
  throw Error('Concurrent sync. Please retry.')
}

export function progressStore(client, userId) {
  const table = () => client.from('academy_progress')
  return {
    async read() {
      const { data, error } = await table().select('results,version,generation').eq('user_id', userId).maybeSingle()
      if (error) throw error
      return data
    },
    async write(version, next) {
      const query = version === 0
        ? table().insert({ ...next, user_id: userId })
        : table().update(next).eq('user_id', userId).eq('version', version)
      const { data, error } = await query.select('version')
      if (version === 0 && error?.code === '23505') return false
      if (error) throw error
      return data.length === 1
    },
  }
}
