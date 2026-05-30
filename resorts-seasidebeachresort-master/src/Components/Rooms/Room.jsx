import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import './Room.css'
import sroom1 from '../../assets/sroom1.jpg'
import sroom2 from '../../assets/sroom2.jpg'
import sroom3 from '../../assets/sroom3.jpg'
import sroom4 from '../../assets/sroom4.jpg'
import { apiGet } from '../../api'

const roomPhotos = [sroom1, sroom2, sroom3, sroom4]

function Room() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [imageIndices, setImageIndices] = useState({})

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError('')
      try {
        const data = await apiGet('/api/rooms')
        if (!cancelled) {
          setRooms(Array.isArray(data) ? data : [])
          const indices = {}
          data?.forEach((room) => {
            indices[room.id] = 0
          })
          setImageIndices(indices)
        }
      } catch (e) {
        if (!cancelled) setError(e.message || 'Could not load rooms.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const nextImage = (roomId) => {
    setImageIndices((prev) => ({
      ...prev,
      [roomId]: (prev[roomId] + 1) % roomPhotos.length,
    }))
  }

  const prevImage = (roomId) => {
    setImageIndices((prev) => ({
      ...prev,
      [roomId]: (prev[roomId] - 1 + roomPhotos.length) % roomPhotos.length,
    }))
  }

  return (
    <div className="rooms-container">
      <p className="ourrooms">━━ Our Rooms ━━</p>
      <h2>Luxury & Comfort</h2>
      <p className="rooms-sub">
        Experience our carefully designed rooms with modern amenities and stunning views.
      </p>
      <p className="rooms-book-cta">
        <Link to="/book">Reserve a room →</Link>
      </p>

      {loading && <p className="rooms-status">Loading rooms…</p>}
      {error && <p className="rooms-error">{error}</p>}

      {!loading && !error && rooms.length === 0 && (
        <p className="rooms-status">No rooms listed yet. Add them in Admin → Rooms.</p>
      )}

      <div className="rooms">
        {rooms.map((room) => (
          <div className="room-card" key={room.id}>
            <div className="room-image-wrapper">
              <img
                src={roomPhotos[imageIndices[room.id] || 0]}
                alt={room.name}
                className="room-image"
              />
              <button
                className="room-nav room-nav-prev"
                onClick={() => prevImage(room.id)}
                aria-label="Previous image"
              >
                ‹
              </button>
              <button
                className="room-nav room-nav-next"
                onClick={() => nextImage(room.id)}
                aria-label="Next image"
              >
                ›
              </button>
              <div className="room-image-counter">
                {(imageIndices[room.id] || 0) + 1} / {roomPhotos.length}
              </div>
            </div>

            <div className="room-info">
              <h3 className="room-name">{room.name}</h3>
              <p className="room-description">{room.description}</p>
              <div className="room-price-capacity">
                <span className="room-price">
                  ${Number(room.pricePerNight).toLocaleString()} / night
                </span>
                <span className="room-capacity">
                  Up to {room.capacity} {room.capacity === 1 ? 'guest' : 'guests'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <p className="rooms-foot">
        Total: <strong>{rooms.length}</strong> room{rooms.length === 1 ? '' : 's'}
      </p>
    </div>
  )
}

export default Room
