import 'fake-indexeddb/auto'
import { afterEach } from 'vitest'
import { db } from '../lib/db'

// Every test starts with an empty database.
afterEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()))
})
