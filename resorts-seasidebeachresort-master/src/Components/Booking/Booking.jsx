import { useEffect, useState } from 'react'
import { apiGet, apiPost } from '../../api'
import './Booking.css'

function Booking() {
  const [rooms, setRooms] = useState([])
  const [roomId, setRoomId] = useState('')
  const [date, setDate] = useState('')
  const [guestName, setGuestName] = useState('')
  const [guestEmail, setGuestEmail] = useState('')
  const [bookedDates, setBookedDates] = useState([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [loadingDates, setLoadingDates] = useState(false)
  const [checking, setChecking] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [available, setAvailable] = useState(null)
  const [error, setError] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [mockPayBusy, setMockPayBusy] = useState(false)

  useEffect(() => {
    setError('')
  }, [roomId, date, guestName, guestEmail])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await apiGet('/api/rooms')
        if (!cancelled) {
          const list = Array.isArray(data) ? data : []
          setRooms(list)
          if (list[0]?.id) setRoomId(list[0].id)
        }
      } catch {
        if (!cancelled) setRooms([])
      } finally {
        if (!cancelled) setLoadingRooms(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!roomId) {
      setBookedDates([])
      return
    }
    let cancelled = false
    setLoadingDates(true)
    ;(async () => {
      try {
        const { dates } = await apiGet(`/api/booked-dates?roomId=${encodeURIComponent(roomId)}`)
        if (!cancelled) setBookedDates(dates || [])
      } catch {
        if (!cancelled) setBookedDates([])
      } finally {
        if (!cancelled) setLoadingDates(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [roomId])

  useEffect(() => {
    if (!roomId || !date) {
      setAvailable(null)
      return
    }
    if (bookedDates.includes(date)) {
      setAvailable(false)
      return
    }
    let cancelled = false
    setChecking(true)
    setAvailable(null)
    ;(async () => {
      try {
        const data = await apiGet(
          `/api/availability/${encodeURIComponent(roomId)}/${encodeURIComponent(date)}`
        )
        if (!cancelled) setAvailable(Boolean(data.available))
      } catch {
        if (!cancelled) setAvailable(null)
      } finally {
        if (!cancelled) setChecking(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [roomId, date, bookedDates])

  async function completeBookingAfterPayment() {
    setSubmitting(true)
    try {
      await apiPost('/api/bookings', {
        roomId,
        date,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
      })
      window.alert('Your stay is booked for that date. Thank you!')
      setBookedDates((prev) => [...new Set([...prev, date])].sort())
      setGuestName('')
      setGuestEmail('')
      setDate('')
      setAvailable(null)
    } catch (err) {
      if (err.status === 409) {
        setError('That slot was just booked. Please choose another date or room.')
        setBookedDates((prev) => [...new Set([...prev, date])].sort())
      } else {
        setError(err.message || 'Booking failed. Try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!roomId || !date || !guestName.trim() || !guestEmail.trim()) {
      setError('Please choose a room and date, and enter your name and email.')
      return
    }
    if (available === false) {
      setError('That room is already booked for this date. Please pick another day or room.')
      return
    }
    setShowPaymentModal(true)
    setMockPayBusy(false)
  }

  function closePaymentModal() {
    if (mockPayBusy || submitting) return
    setShowPaymentModal(false)
  }

  async function handleMockPayment() {
    setMockPayBusy(true)
    setError('')
    try {
      await new Promise((r) => setTimeout(r, 1100))
      setShowPaymentModal(false)
      await completeBookingAfterPayment()
    } finally {
      setMockPayBusy(false)
    }
  }

  const minDate = new Date().toISOString().slice(0, 10)
  const selectedRoom = rooms.find((r) => r.id === roomId)
  const price =
    selectedRoom && typeof selectedRoom.pricePerNight === 'number' ? selectedRoom.pricePerNight : 0
  const formatRs = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`

  return (
    <div className="booking-page">
      <h6>━━ Reserve ━━</h6>
      <h2>Book Your Stay</h2>
      <p className="booking-lead">
        Pick a room and night. Each room allows at most one reservation per calendar date. Checkout is for demo only
        — no real charge.
      </p>

      <form className="booking-form" onSubmit={handleSubmit}>
        <label className="booking-label">
          Room
          <select
            className="booking-input"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            disabled={loadingRooms || rooms.length === 0}
            required
          >
            {rooms.length === 0 ? <option value="">No rooms available</option> : null}
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
                {typeof r.pricePerNight === 'number' ? ` — ${formatRs(r.pricePerNight)}/night` : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="booking-label">
          Check-in date
          <input
            type="date"
            className="booking-input"
            value={date}
            min={minDate}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>
        {roomId && date && (
          <p className="booking-status" role="status">
            {loadingDates || checking
              ? 'Checking availability…'
              : available === false
                ? 'Unavailable — this room is already booked that night.'
                : available === true
                  ? 'Available — you can book this room for that date.'
                  : 'Could not verify availability.'}
          </p>
        )}

        <label className="booking-label">
          Full name
          <input
            type="text"
            className="booking-input"
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            autoComplete="name"
            required
          />
        </label>

        <label className="booking-label">
          Email
          <input
            type="email"
            className="booking-input"
            value={guestEmail}
            onChange={(e) => setGuestEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        {error && <p className="booking-error">{error}</p>}

        <button
          type="submit"
          className="booking-submit"
          disabled={
            submitting ||
            mockPayBusy ||
            showPaymentModal ||
            available === false ||
            !roomId ||
            rooms.length === 0
          }
        >
          {submitting ? 'Confirming…' : 'Continue to payment'}
        </button>
      </form>

      {showPaymentModal && (
        <div
          className="booking-payment-backdrop"
          role="presentation"
          onClick={(e) => e.target === e.currentTarget && closePaymentModal()}
        >
          <div className="booking-payment-modal" role="dialog" aria-modal="true" aria-labelledby="booking-pay-title">
            <h3 id="booking-pay-title" className="booking-payment-title">
              Checkout
            </h3>
            <p className="booking-payment-note">
              No payment processor — your reservation is confirmed after you complete this step.
            </p>
            <ul className="booking-payment-summary">
              <li>
                <span>Room</span>
                <span>{selectedRoom?.name || '—'}</span>
              </li>
              <li>
                <span>Night</span>
                <span>{date}</span>
              </li>
              <li>
                <span>Guest</span>
                <span>{guestName.trim()}</span>
              </li>
              <li className="booking-payment-total">
                <span>Total (1 night)</span>
                <span>{formatRs(price)}</span>
              </li>
            </ul>
            <div className="booking-payment-actions">
              <button type="button" className="booking-payment-cancel" onClick={closePaymentModal} disabled={mockPayBusy}>
                Cancel
              </button>
              <button
                type="button"
                className="booking-payment-pay"
                onClick={handleMockPayment}
                disabled={mockPayBusy || submitting}
              >
                {mockPayBusy ? 'Processing…' : `Pay ${formatRs(price)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Booking
