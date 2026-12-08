import { expect, it, vi } from 'vitest'
import { createAirportPreviewStore } from './design-preview-model'

const airport = { id: 7, name: 'Toronto Pearson', iataCode: 'YYZ', city: 'Toronto', country: 'Canada', timezone: 'America/Toronto' }
it('keeps CRUD in memory, rejects duplicate codes and never changes the input snapshot', async () => {
  const change = vi.fn(), rows = [airport]
  const store = createAirportPreviewStore(rows, [], change)
  const created = await store.create({ ...airport, iataCode: 'ZZZ' })
  expect(created.id).not.toBe(airport.id)
  await expect(store.create({ ...airport, iataCode: 'ZZZ' })).rejects.toMatchObject({ status: 409 })
  await store.update(created.id, { ...created, name: 'Updated preview airport' })
  expect((await store.list()).find(row => row.id === created.id).name).toBe('Updated preview airport')
  await store.remove(created.id)
  expect(await store.list()).toEqual([airport])
  expect(rows).toEqual([airport])
  expect(change).toHaveBeenCalledTimes(3)
})
it('protects referenced airports and validates the three-letter code', async () => {
  const store = createAirportPreviewStore([airport], [7])
  await expect(store.remove(7)).rejects.toMatchObject({ status: 409 })
  await expect(store.create({ ...airport, iataCode: 'BADCODE' })).rejects.toMatchObject({ status: 400 })
})
