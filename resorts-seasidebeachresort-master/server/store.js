import crypto from 'crypto'
import { getDb } from './db.js'

export function normalizeDate(input) {
  if (typeof input !== 'string') return null
  const trimmed = input.trim()
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null
  const d = new Date(trimmed + 'T12:00:00.000Z')
  if (Number.isNaN(d.getTime())) return null
  if (d.toISOString().slice(0, 10) !== trimmed) return null
  return trimmed
}

function mapRoom(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    description: row.description ?? '',
    pricePerNight: row.price_per_night,
    capacity: row.capacity,
    createdAt: row.created_at,
  }
}

function mapCustomer(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone ?? '',
    createdAt: row.created_at,
  }
}

function mapBookingRow(row) {
  if (!row) return null
  return {
    id: row.id,
    roomId: row.room_id ?? row.roomId,
    customerId: row.customer_id ?? row.customerId,
    date: row.date,
    notes: row.notes ?? '',
    createdAt: row.created_at ?? row.createdAt,
  }
}

export function readRooms() {
  const rows = getDb().prepare('SELECT * FROM rooms ORDER BY created_at ASC').all()
  return rows.map(mapRoom)
}

export function getRoomById(id) {
  const row = getDb().prepare('SELECT * FROM rooms WHERE id = ?').get(id)
  return mapRoom(row)
}

export function createRoom(room) {
  const db = getDb()
  db.prepare(
    `INSERT INTO rooms (id, name, description, price_per_night, capacity, created_at)
     VALUES (@id, @name, @description, @price_per_night, @capacity, @created_at)`
  ).run({
    id: room.id,
    name: room.name,
    description: room.description ?? '',
    price_per_night: room.pricePerNight ?? 0,
    capacity: room.capacity ?? 1,
    created_at: room.createdAt,
  })
  return getRoomById(room.id)
}

export function updateRoom(id, patch) {
  const cur = getRoomById(id)
  if (!cur) return null
  const name = patch.name !== undefined ? patch.name : cur.name
  const description = patch.description !== undefined ? patch.description : cur.description
  const pricePerNight =
    patch.pricePerNight !== undefined ? Number(patch.pricePerNight) : cur.pricePerNight
  const capacity = patch.capacity !== undefined ? Number(patch.capacity) : cur.capacity
  getDb()
    .prepare(
      `UPDATE rooms SET name = ?, description = ?, price_per_night = ?, capacity = ?
       WHERE id = ?`
    )
    .run(name, description, Number.isFinite(pricePerNight) && pricePerNight >= 0 ? pricePerNight : cur.pricePerNight, Number.isFinite(capacity) && capacity > 0 ? Math.floor(capacity) : cur.capacity, id)
  return getRoomById(id)
}

export function deleteRoom(id) {
  const r = getDb().prepare('DELETE FROM rooms WHERE id = ?').run(id)
  return r.changes > 0
}

export function countRooms() {
  return getDb().prepare('SELECT COUNT(*) AS c FROM rooms').get().c
}

export function readCustomers() {
  const rows = getDb().prepare('SELECT * FROM customers ORDER BY name COLLATE NOCASE ASC').all()
  return rows.map(mapCustomer)
}

export function getCustomerById(id) {
  return mapCustomer(getDb().prepare('SELECT * FROM customers WHERE id = ?').get(id))
}

export function createCustomer(customer) {
  const db = getDb()
  try {
    db.prepare(
      `INSERT INTO customers (id, name, email, phone, created_at)
       VALUES (@id, @name, @email, @phone, @created_at)`
    ).run({
      id: customer.id,
      name: customer.name,
      email: customer.email.trim().toLowerCase(),
      phone: customer.phone ?? '',
      created_at: customer.createdAt,
    })
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const err = new Error('Email already exists')
      err.code = 'CONFLICT'
      throw err
    }
    throw e
  }
  return getCustomerById(customer.id)
}

export function updateCustomer(id, patch) {
  const cur = getCustomerById(id)
  if (!cur) return null
  const name = patch.name !== undefined ? patch.name : cur.name
  const email = patch.email !== undefined ? patch.email.trim().toLowerCase() : cur.email
  const phone = patch.phone !== undefined ? patch.phone : cur.phone
  try {
    getDb()
      .prepare(`UPDATE customers SET name = ?, email = ?, phone = ? WHERE id = ?`)
      .run(name, email, phone, id)
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const err = new Error('Email already in use')
      err.code = 'CONFLICT'
      throw err
    }
    throw e
  }
  return getCustomerById(id)
}

export function deleteCustomer(id) {
  const r = getDb().prepare('DELETE FROM customers WHERE id = ?').run(id)
  return r.changes > 0
}

export function findCustomerByEmail(email) {
  const row = getDb().prepare('SELECT * FROM customers WHERE lower(email) = lower(?)').get(email.trim())
  return mapCustomer(row)
}

/** Upsert by email (for public booking); returns customer row. */
export function upsertCustomerByNameAndEmail(name, email) {
  const db = getDb()
  const e = email.trim().toLowerCase()
  const id = crypto.randomUUID()
  const now = new Date().toISOString()
  const stmt = db.prepare(`
    INSERT INTO customers (id, name, email, phone, created_at)
    VALUES (?, ?, ?, '', ?)
    ON CONFLICT(email) DO UPDATE SET name = excluded.name
    RETURNING *
  `)
  const row = stmt.get(id, name.trim(), e, now)
  return mapCustomer(row)
}

export function getBookings() {
  const rows = getDb()
    .prepare(
      `SELECT id, room_id, customer_id, date, notes, created_at FROM bookings ORDER BY date ASC, created_at ASC`
    )
    .all()
  return rows.map((r) => mapBookingRow(r))
}

export function getBookingById(id) {
  const row = getDb()
    .prepare(`SELECT id, room_id, customer_id, date, notes, created_at FROM bookings WHERE id = ?`)
    .get(id)
  return mapBookingRow(row)
}

export function insertBooking(booking) {
  try {
    getDb()
      .prepare(
        `INSERT INTO bookings (id, room_id, customer_id, date, notes, created_at)
         VALUES (@id, @room_id, @customer_id, @date, @notes, @created_at)`
      )
      .run({
        id: booking.id,
        room_id: booking.roomId,
        customer_id: booking.customerId,
        date: booking.date,
        notes: booking.notes ?? '',
        created_at: booking.createdAt,
      })
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const err = new Error('Room already booked for this date')
      err.code = 'CONFLICT'
      throw err
    }
    throw e
  }
  return getBookingById(booking.id)
}

export function updateBooking(id, patch) {
  const cur = getBookingById(id)
  if (!cur) return null
  const roomId = patch.roomId !== undefined ? patch.roomId : cur.roomId
  const customerId = patch.customerId !== undefined ? patch.customerId : cur.customerId
  const date = patch.date !== undefined ? patch.date : cur.date
  const notes = patch.notes !== undefined ? patch.notes : cur.notes
  try {
    getDb()
      .prepare(
        `UPDATE bookings SET room_id = ?, customer_id = ?, date = ?, notes = ? WHERE id = ?`
      )
      .run(roomId, customerId, date, notes, id)
  } catch (e) {
    if (e.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const err = new Error('Room already booked for this date')
      err.code = 'CONFLICT'
      throw err
    }
    throw e
  }
  return getBookingById(id)
}

export function deleteBooking(id) {
  const r = getDb().prepare('DELETE FROM bookings WHERE id = ?').run(id)
  return r.changes > 0
}

export function getEnrichedBookings() {
  const rows = getDb()
    .prepare(
      `SELECT
        b.id AS id,
        b.room_id AS roomId,
        b.customer_id AS customerId,
        b.date AS date,
        b.notes AS notes,
        b.created_at AS createdAt,
        r.name AS roomName,
        c.name AS guestName,
        c.email AS guestEmail
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      JOIN customers c ON c.id = b.customer_id
      ORDER BY b.date ASC, b.created_at ASC`
    )
    .all()
  return rows.map((row) => ({
    id: row.id,
    roomId: row.roomId,
    customerId: row.customerId,
    date: row.date,
    notes: row.notes ?? '',
    createdAt: row.createdAt,
    roomName: row.roomName,
    guestName: row.guestName,
    guestEmail: row.guestEmail,
  }))
}

export function getEnrichedBookingById(id) {
  const row = getDb()
    .prepare(
      `SELECT
        b.id AS id,
        b.room_id AS roomId,
        b.customer_id AS customerId,
        b.date AS date,
        b.notes AS notes,
        b.created_at AS createdAt,
        r.name AS roomName,
        c.name AS guestName,
        c.email AS guestEmail
      FROM bookings b
      JOIN rooms r ON r.id = b.room_id
      JOIN customers c ON c.id = b.customer_id
      WHERE b.id = ?`
    )
    .get(id)
  if (!row) return null
  return {
    id: row.id,
    roomId: row.roomId,
    customerId: row.customerId,
    date: row.date,
    notes: row.notes ?? '',
    createdAt: row.createdAt,
    roomName: row.roomName,
    guestName: row.guestName,
    guestEmail: row.guestEmail,
  }
}

export function getBookedDatesForRoom(roomId) {
  const rows = getDb()
    .prepare(`SELECT DISTINCT date FROM bookings WHERE room_id = ? ORDER BY date ASC`)
    .all(roomId)
  return rows.map((r) => r.date)
}

export function isSlotAvailable(roomId, date) {
  const row = getDb().prepare('SELECT 1 FROM bookings WHERE room_id = ? AND date = ?').get(roomId, date)
  return !row
}
