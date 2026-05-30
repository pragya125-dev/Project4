import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Banner.css'
import goldensand from '../../assets/goldensand.png'
import outside1 from '../../assets/outside1.jpg'
import outside3 from '../../assets/outside3.jpg'
import roomJpg from '../../assets/room.jpg'

const bannerImages = [
  goldensand,
  outside1,
  outside3,
  roomJpg
]

const Banner = () => {
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % bannerImages.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + bannerImages.length) % bannerImages.length)
  }

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % bannerImages.length)
  }

  return (
    <div className="banner-root">
      <div className="banner-carousel">
        {bannerImages.map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`Golden Sand Eco Resort ${idx + 1}`}
            className={`banner-slide ${idx === currentIndex ? 'active' : ''}`}
          />
        ))}
      </div>

      <button className="banner-nav banner-prev" onClick={goToPrev} aria-label="Previous slide">
        ‹
      </button>
      <button className="banner-nav banner-next" onClick={goToNext} aria-label="Next slide">
        ›
      </button>

      <div className="banner-cta" aria-label="Book a stay">
        <p className="banner-cta-eyebrow">Welcome to</p>
        <h2 className="banner-cta-title">Golden Sand Eco Resort</h2>
        <p className="banner-cta-sub">Experience Luxury & Nature Together</p>
        <div className="banner-cta-actions">
          <Link to="/book" className="banner-cta-primary">
            Book Now
          </Link>
          <Link to="/rooms" className="banner-cta-secondary">
            View Rooms
          </Link>
        </div>
      </div>

      <div className="banner-indicators">
        {bannerImages.map((_, idx) => (
          <button
            key={idx}
            className={`indicator ${idx === currentIndex ? 'active' : ''}`}
            onClick={() => setCurrentIndex(idx)}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  )
}

export default Banner
