import React, { useState } from 'react';
import './About.css';
import outside1 from '../../assets/outside1.jpg';
import outside2 from '../../assets/outside2.jpg';
import outside3 from '../../assets/outside3.jpg';
import nightview from '../../assets/nightview.jpg';
import { IoIosCall } from "react-icons/io";

const aboutImages = [outside1, outside2, outside3, nightview];

const About = () => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % aboutImages.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + aboutImages.length) % aboutImages.length);
  };

  return (
    <div className="about">
      <div className="abt-imgs-container">
        <div className="abt-image-slider">
          <img src={aboutImages[currentImageIndex]} alt="About Golden Sand Eco Resort" className="abt-main-image" />
          <button className="abt-slider-btn abt-slider-prev" onClick={prevImage} aria-label="Previous image">
            ‹
          </button>
          <button className="abt-slider-btn abt-slider-next" onClick={nextImage} aria-label="Next image">
            ›
          </button>
          <div className="abt-image-indicators">
            {aboutImages.map((_, idx) => (
              <button
                key={idx}
                className={`abt-indicator ${idx === currentImageIndex ? 'active' : ''}`}
                onClick={() => setCurrentImageIndex(idx)}
                aria-label={`View image ${idx + 1}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="abt-info">
        <div className="abt-info1">
          <h4>About Us ━━</h4>
          <h2>Welcome to Golden Sand Eco Resort</h2>
        </div>
        <div className="abt-info2">
          <p>
            This section is a visual template showcase with flexible layout and
            image tiles. Use it to present your resort theme, ambience, or
            service categories.
          </p>
          <p>
            The layout is designed for beachside destinations, luxury resorts,
            or travel brands that want a clean branded template experience.
          </p>
          <p>Replace these lines with your own branded content later.</p>
        </div>
        <div className="abt-info4">
          <IoIosCall className="iicon" />
          <a href="tel:+10000000000">+1 000 000 0000</a>
        </div>
      </div>
    </div>
  );
};

export default About;
