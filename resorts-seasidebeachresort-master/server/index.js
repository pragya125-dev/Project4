import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'
import cors from 'cors'
import crypto from 'crypto'
import { initDb } from './db.js'
import * as store from './store.js'
import { signAdminToken, requireAdmin, checkAdminCredentials } from './auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// `.env` wins over a stale PORT exported in the shell (dotenv default does not override).
dotenv.config({ path: path.join(__dirname, '..', '.env'), override: true })

initDb(process.env.SQLITE_PATH)

const PORT = Number(process.env.PORT) || 3001

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, db: 'sqlite' })
})

app.get('/api/rooms', (_req, res) => {
  try {
    res.json(store.readRooms())
  } catch {
    res.status(500).json({ error: 'Failed to load rooms' })
  }
})

app.get('/api/bookings', (_req, res) => {
  try {
    res.json(store.getEnrichedBookings())
  } catch {
    res.status(500).json({ error: 'Failed to load bookings' })
  }
})

app.get('/api/booked-dates', (req, res) => {
  const roomId = typeof req.query.roomId === 'string' ? req.query.roomId.trim() : ''
  if (!roomId) {
    res.status(400).json({ error: 'roomId query parameter is required.' })
    return
  }
  try {
    res.json({ dates: store.getBookedDatesForRoom(roomId) })
  } catch {
    res.status(500).json({ error: 'Failed to load dates' })
  }
})

app.get('/api/availability/:roomId/:date', (req, res) => {
  const date = store.normalizeDate(req.params.date)
  const roomId = req.params.roomId?.trim()
  if (!roomId) {
    res.status(400).json({ error: 'Invalid room.' })
    return
  }
  if (!date) {
    res.status(400).json({ error: 'Invalid date. Use YYYY-MM-DD.' })
    return
  }
  try {
    const rooms = store.readRooms()
    if (!rooms.some((r) => r.id === roomId)) {
      res.status(404).json({ error: 'Room not found.' })
      return
    }
    const available = store.isSlotAvailable(roomId, date)
    res.json({ roomId, date, available })
  } catch {
    res.status(500).json({ error: 'Failed to check availability' })
  }
})

app.post('/api/bookings', (req, res) => {
  const { date: rawDate, guestName, guestEmail, roomId: rawRoomId } = req.body || {}
  const date = store.normalizeDate(rawDate)
  const roomId = typeof rawRoomId === 'string' ? rawRoomId.trim() : ''
  const name = typeof guestName === 'string' ? guestName.trim() : ''
  const email = typeof guestEmail === 'string' ? guestEmail.trim() : ''

  if (!roomId) {
    res.status(400).json({ error: 'roomId is required.' })
    return
  }
  if (!date) {
    res.status(400).json({ error: 'Invalid or missing date (YYYY-MM-DD).' })
    return
  }
  if (!name || !email) {
    res.status(400).json({ error: 'guestName and guestEmail are required.' })
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Invalid email address.' })
    return
  }

  try {
    const rooms = store.readRooms()
    if (!rooms.some((r) => r.id === roomId)) {
      res.status(404).json({ error: 'Room not found.' })
      return
    }
    if (!store.isSlotAvailable(roomId, date)) {
      res.status(409).json({ error: 'That room is already booked for this date.', date, roomId })
      return
    }

    const customer = store.upsertCustomerByNameAndEmail(name, email)
    const booking = {
      id: crypto.randomUUID(),
      roomId,
      customerId: customer.id,
      date,
      notes: '',
      createdAt: new Date().toISOString(),
    }
    try {
      store.insertBooking(booking)
    } catch (err) {
      if (err.code === 'CONFLICT') {
        res.status(409).json({ error: 'That room is already booked for this date.', date, roomId })
        return
      }
      throw err
    }
    const enriched = store.getEnrichedBookingById(booking.id)
    res.status(201).json(enriched)
  } catch {
    res.status(500).json({ error: 'Could not create booking.' })
  }
})

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {}
  if (!checkAdminCredentials(String(username || ''), String(password || ''))) {
    res.status(401).json({ error: 'Invalid username or password.' })
    return
  }
  res.json({ token: signAdminToken() })
})

app.get('/api/admin/me', requireAdmin, (_req, res) => {
  res.json({ role: 'admin' })
})

app.get('/api/admin/rooms', requireAdmin, (_req, res) => {
  try {
    res.json(store.readRooms())
  } catch {
    res.status(500).json({ error: 'Failed to load rooms' })
  }
})

app.post('/api/admin/rooms', requireAdmin, (req, res) => {
  const { name, description, pricePerNight, capacity } = req.body || {}
  const n = typeof name === 'string' ? name.trim() : ''
  if (!n) {
    res.status(400).json({ error: 'name is required.' })
    return
  }
  const price = Number(pricePerNight)
  const cap = Number(capacity)
  const room = {
    id: crypto.randomUUID(),
    name: n,
    description: typeof description === 'string' ? description : '',
    pricePerNight: Number.isFinite(price) && price >= 0 ? price : 0,
    capacity: Number.isFinite(cap) && cap > 0 ? Math.floor(cap) : 1,
    createdAt: new Date().toISOString(),
  }
  try {
    store.createRoom(room)
    res.status(201).json(store.getRoomById(room.id))
  } catch {
    res.status(500).json({ error: 'Could not create room.' })
  }
})

app.put('/api/admin/rooms/:id', requireAdmin, (req, res) => {
  const { name, description, pricePerNight, capacity } = req.body || {}
  try {
    const cur = store.getRoomById(req.params.id)
    if (!cur) {
      res.status(404).json({ error: 'Room not found.' })
      return
    }
    const n = typeof name === 'string' ? name.trim() : cur.name
    if (!n) {
      res.status(400).json({ error: 'name cannot be empty.' })
      return
    }
    const price = pricePerNight !== undefined ? Number(pricePerNight) : cur.pricePerNight
    const cap = capacity !== undefined ? Number(capacity) : cur.capacity
    const updated = store.updateRoom(req.params.id, {
      name: n,
      description: typeof description === 'string' ? description : cur.description ?? '',
      pricePerNight: Number.isFinite(price) && price >= 0 ? price : cur.pricePerNight,
      capacity: Number.isFinite(cap) && cap > 0 ? Math.floor(cap) : cur.capacity,
    })
    res.json(updated)
  } catch {
    res.status(500).json({ error: 'Could not update room.' })
  }
})

app.delete('/api/admin/rooms/:id', requireAdmin, (req, res) => {
  try {
    if (store.countRooms() <= 1) {
      res.status(400).json({ error: 'At least one room must remain.' })
      return
    }
    const bookings = store.getBookings()
    if (bookings.some((b) => b.roomId === req.params.id)) {
      res.status(409).json({ error: 'Cannot delete room with existing bookings.' })
      return
    }
    const deleted = store.deleteRoom(req.params.id)
    if (!deleted) {
      res.status(404).json({ error: 'Room not found.' })
      return
    }
    res.status(204).end()
  } catch {
    res.status(500).json({ error: 'Could not delete room.' })
  }
})

app.get('/api/admin/customers', requireAdmin, (_req, res) => {
  try {
    res.json(store.readCustomers())
  } catch {
    res.status(500).json({ error: 'Failed to load customers' })
  }
})

app.post('/api/admin/customers', requireAdmin, (req, res) => {
  const { name, email, phone } = req.body || {}
  const n = typeof name === 'string' ? name.trim() : ''
  const e = typeof email === 'string' ? email.trim().toLowerCase() : ''
  if (!n || !e) {
    res.status(400).json({ error: 'name and email are required.' })
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
    res.status(400).json({ error: 'Invalid email.' })
    return
  }
  if (store.findCustomerByEmail(e)) {
    res.status(409).json({ error: 'A customer with this email already exists.' })
    return
  }
  const customer = {
    id: crypto.randomUUID(),
    name: n,
    email: e,
    phone: typeof phone === 'string' ? phone.trim() : '',
    createdAt: new Date().toISOString(),
  }
  try {
    store.createCustomer(customer)
    res.status(201).json(store.getCustomerById(customer.id))
  } catch (err) {
    if (err.code === 'CONFLICT') {
      res.status(409).json({ error: 'A customer with this email already exists.' })
      return
    }
    res.status(500).json({ error: 'Could not create customer.' })
  }
})

app.put('/api/admin/customers/:id', requireAdmin, (req, res) => {
  const { name, email, phone } = req.body || {}
  try {
    const cur = store.getCustomerById(req.params.id)
    if (!cur) {
      res.status(404).json({ error: 'Customer not found.' })
      return
    }
    const n = typeof name === 'string' ? name.trim() : cur.name
    const e = typeof email === 'string' ? email.trim().toLowerCase() : cur.email
    if (!n || !e) {
      res.status(400).json({ error: 'name and email cannot be empty.' })
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
      res.status(400).json({ error: 'Invalid email.' })
      return
    }
    const other = store.findCustomerByEmail(e)
    if (other && other.id !== cur.id) {
      res.status(409).json({ error: 'Email already in use.' })
      return
    }
    try {
      const updated = store.updateCustomer(req.params.id, {
        name: n,
        email: e,
        phone: typeof phone === 'string' ? phone.trim() : cur.phone ?? '',
      })
      res.json(updated)
    } catch (err) {
      if (err.code === 'CONFLICT') {
        res.status(409).json({ error: 'Email already in use.' })
        return
      }
      throw err
    }
  } catch {
    res.status(500).json({ error: 'Could not update customer.' })
  }
})

app.delete('/api/admin/customers/:id', requireAdmin, (req, res) => {
  try {
    const bookings = store.getBookings()
    if (bookings.some((b) => b.customerId === req.params.id)) {
      res.status(409).json({ error: 'Cannot delete customer with existing bookings.' })
      return
    }
    const deleted = store.deleteCustomer(req.params.id)
    if (!deleted) {
      res.status(404).json({ error: 'Customer not found.' })
      return
    }
    res.status(204).end()
  } catch {
    res.status(500).json({ error: 'Could not delete customer.' })
  }
})

app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
  try {
    res.json(store.getEnrichedBookings())
  } catch {
    res.status(500).json({ error: 'Failed to load bookings' })
  }
})

app.post('/api/admin/bookings', requireAdmin, (req, res) => {
  const { roomId: rawRoomId, customerId: rawCustomerId, date: rawDate, notes } = req.body || {}
  const date = store.normalizeDate(rawDate)
  const roomId = typeof rawRoomId === 'string' ? rawRoomId.trim() : ''
  const customerId = typeof rawCustomerId === 'string' ? rawCustomerId.trim() : ''
  if (!roomId || !customerId || !date) {
    res.status(400).json({ error: 'roomId, customerId, and date (YYYY-MM-DD) are required.' })
    return
  }
  try {
    const rooms = store.readRooms()
    const customers = store.readCustomers()
    if (!rooms.some((r) => r.id === roomId)) {
      res.status(404).json({ error: 'Room not found.' })
      return
    }
    if (!customers.some((c) => c.id === customerId)) {
      res.status(404).json({ error: 'Customer not found.' })
      return
    }
    if (!store.isSlotAvailable(roomId, date)) {
      res.status(409).json({ error: 'This room is already booked for that date.' })
      return
    }
    const booking = {
      id: crypto.randomUUID(),
      roomId,
      customerId,
      date,
      notes: typeof notes === 'string' ? notes : '',
      createdAt: new Date().toISOString(),
    }
    try {
      store.insertBooking(booking)
    } catch (err) {
      if (err.code === 'CONFLICT') {
        res.status(409).json({ error: 'This room is already booked for that date.' })
        return
      }
      throw err
    }
    res.status(201).json(store.getEnrichedBookingById(booking.id))
  } catch {
    res.status(500).json({ error: 'Could not create booking.' })
  }
})

app.put('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const { roomId: rawRoomId, customerId: rawCustomerId, date: rawDate, notes } = req.body || {}
  try {
    const cur = store.getBookingById(req.params.id)
    if (!cur) {
      res.status(404).json({ error: 'Booking not found.' })
      return
    }
    const roomId = typeof rawRoomId === 'string' ? rawRoomId.trim() : cur.roomId
    const customerId = typeof rawCustomerId === 'string' ? rawCustomerId.trim() : cur.customerId
    const date = rawDate !== undefined ? store.normalizeDate(rawDate) : cur.date
    if (!date) {
      res.status(400).json({ error: 'Invalid date.' })
      return
    }
    const rooms = store.readRooms()
    const customers = store.readCustomers()
    if (!rooms.some((r) => r.id === roomId)) {
      res.status(404).json({ error: 'Room not found.' })
      return
    }
    if (!customers.some((c) => c.id === customerId)) {
      res.status(404).json({ error: 'Customer not found.' })
      return
    }
    const bookings = store.getBookings()
    if (bookings.some((b) => b.id !== cur.id && b.roomId === roomId && b.date === date)) {
      res.status(409).json({ error: 'This room is already booked for that date.' })
      return
    }
    try {
      const updated = store.updateBooking(req.params.id, {
        roomId,
        customerId,
        date,
        notes: typeof notes === 'string' ? notes : cur.notes ?? '',
      })
      res.json(store.getEnrichedBookingById(updated.id))
    } catch (err) {
      if (err.code === 'CONFLICT') {
        res.status(409).json({ error: 'This room is already booked for that date.' })
        return
      }
      throw err
    }
  } catch {
    res.status(500).json({ error: 'Could not update booking.' })
  }
})

app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  try {
    const deleted = store.deleteBooking(req.params.id)
    if (!deleted) {
      res.status(404).json({ error: 'Booking not found.' })
      return
    }
    res.status(204).end()
  } catch {
    res.status(500).json({ error: 'Could not delete booking.' })
  }
})

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT} (SQLite)`)
})
