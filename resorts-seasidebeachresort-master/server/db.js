import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import Database from 'better-sqlite3'
import crypto from 'crypto'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, '..', 'data')

let db

export function getDb() {
  if (!db) throw new Error('Database not initialized. Call initDb() first.')
  return db
}

function readJsonFile(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8')
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data : null
  } catch {
    return null
  }
}

function migrateFromJsonFiles(database) {
  const meta = database.prepare(`SELECT value FROM meta WHERE key = 'json_import_v1'`).get()
  if (meta?.value === '1') return

  const roomCount = database.prepare('SELECT COUNT(*) AS c FROM rooms').get().c
  const custCount = database.prepare('SELECT COUNT(*) AS c FROM customers').get().c
  const bookCount = database.prepare('SELECT COUNT(*) AS c FROM bookings').get().c

  if (roomCount > 0 || custCount > 0 || bookCount > 0) {
    database.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('json_import_v1', '1')`).run()
    return
  }

  const roomsPath = path.join(DATA_DIR, 'rooms.json')
  const customersPath = path.join(DATA_DIR, 'customers.json')
  const bookingsPath = path.join(DATA_DIR, 'bookings.json')

  const importRooms = readJsonFile(roomsPath)
  const importCustomers = readJsonFile(customersPath)
  const importBookings = readJsonFile(bookingsPath)

  if (!importRooms && !importCustomers && !importBookings) {
    database.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('json_import_v1', '1')`).run()
    return
  }

  const insertRoom = database.prepare(`
    INSERT OR IGNORE INTO rooms (id, name, description, price_per_night, capacity, created_at)
    VALUES (@id, @name, @description, @price_per_night, @capacity, @created_at)
  `)
  const insertCustomer = database.prepare(`
    INSERT OR IGNORE INTO customers (id, name, email, phone, created_at)
    VALUES (@id, @name, @email, @phone, @created_at)
  `)
  const insertBooking = database.prepare(`
    INSERT OR IGNORE INTO bookings (id, room_id, customer_id, date, notes, created_at)
    VALUES (@id, @room_id, @customer_id, @date, @notes, @created_at)
  `)

  database.transaction(() => {
    if (importRooms) {
      for (const r of importRooms) {
        if (!r?.id || !r?.name) continue
        insertRoom.run({
          id: r.id,
          name: r.name,
          description: typeof r.description === 'string' ? r.description : '',
          price_per_night: Number(r.pricePerNight) || 0,
          capacity: Number(r.capacity) > 0 ? Math.floor(Number(r.capacity)) : 1,
          created_at: r.createdAt || new Date().toISOString(),
        })
      }
    }

    if (importCustomers) {
      for (const c of importCustomers) {
        if (!c?.id || !c?.email) continue
        insertCustomer.run({
          id: c.id,
          name: c.name || '',
          email: String(c.email).trim().toLowerCase(),
          phone: typeof c.phone === 'string' ? c.phone : '',
          created_at: c.createdAt || new Date().toISOString(),
        })
      }
    }

    // Legacy bookings need at least one room; JSON may only ship bookings.json.
    seedRoomCatalog(database)

    const firstRoomId = database.prepare('SELECT id FROM rooms ORDER BY created_at LIMIT 1').get()?.id

    if (importBookings) {
      for (const b of importBookings) {
        if (!b?.id || !b?.date) continue
        let roomId = b.roomId
        let customerId = b.customerId
        const notes = typeof b.notes === 'string' ? b.notes : ''

        if (roomId && customerId) {
          insertBooking.run({
            id: b.id,
            room_id: roomId,
            customer_id: customerId,
            date: b.date,
            notes,
            created_at: b.createdAt || new Date().toISOString(),
          })
          continue
        }

        const email = typeof b.guestEmail === 'string' ? b.guestEmail.trim().toLowerCase() : ''
        const name = typeof b.guestName === 'string' ? b.guestName.trim() : ''
        if (!email || !name || !firstRoomId) continue

        let row = database.prepare('SELECT id FROM customers WHERE lower(email) = lower(?)').get(email)
        if (!row) {
          const cid = crypto.randomUUID()
          insertCustomer.run({
            id: cid,
            name,
            email,
            phone: '',
            created_at: b.createdAt || new Date().toISOString(),
          })
          customerId = cid
        } else {
          customerId = row.id
        }

        insertBooking.run({
          id: b.id || crypto.randomUUID(),
          room_id: firstRoomId,
          customer_id: customerId,
          date: b.date,
          notes,
          created_at: b.createdAt || new Date().toISOString(),
        })
      }
    }
  })()

  database.prepare(`INSERT OR REPLACE INTO meta (key, value) VALUES ('json_import_v1', '1')`).run()
}

/** Public room catalog — idempotent INSERT OR IGNORE (stable IDs). */
function seedRoomCatalog(database) {
  const now = new Date().toISOString()
  const rows = [
    [
      'a1000001-0000-4000-8000-000000000001',
      'Dormitory',
      '6 beds, AC, hot water. Check-in 11:00 · Checkout 10:00.',
      49,
      6,
    ],
    [
      'a1000001-0000-4000-8000-000000000002',
      'AC Room (Triple)',
      'Triple occupancy, AC, hot water. Check-in 11:00 · Checkout 10:00.',
      89,
      3,
    ],
    [
      'a1000001-0000-4000-8000-000000000003',
      'AC Room (Double)',
      'Double occupancy, AC, fan, hot water. Check-in 11:00 · Checkout 10:00.',
      129,
      2,
    ],
    [
      'a1000001-0000-4000-8000-000000000004',
      'AC Dormitory',
      '5 beds, fan, hot water. Check-in 11:00 · Checkout 10:00.',
      59,
      5,
    ],
  ]
  const stmt = database.prepare(
    `INSERT OR IGNORE INTO rooms (id, name, description, price_per_night, capacity, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  )
  for (const [id, name, description, price, cap] of rows) {
    stmt.run(id, name, description, price, cap, now)
  }
}

export function initDb(sqlitePath) {
  const file = sqlitePath || path.join(DATA_DIR, 'resort.db')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  db = new Database(file)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      price_per_night REAL NOT NULL DEFAULT 0,
      capacity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL COLLATE NOCASE UNIQUE,
      phone TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id TEXT PRIMARY KEY,
      room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
      customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
      date TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(room_id, date)
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_room ON bookings(room_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(date);
  `)

  migrateFromJsonFiles(db)
  seedRoomCatalog(db)

  return db
}
