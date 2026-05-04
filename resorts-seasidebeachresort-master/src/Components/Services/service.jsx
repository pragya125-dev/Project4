import { useState } from "react";
import "./Service.css";

function Service() {
  const [showPhone, setShowPhone] = useState(null);

  const handleClick = (index) => {
    setShowPhone(showPhone === index ? null : index);
  };

  return (
    <main className="service-container">
      <p className="service">Other Services</p>
      <p className="text">Explore additional services offered at our property</p>

      <div className="card-section">

        {/* CARD 1 */}
        <div className="cards">
          <div className="top1">
            <h3>Beach Yoga (Extra Cost)</h3>
          </div>

          <p>If you’re looking for a place to relax on the beach...</p>

          <div className="bottom">
            <button onClick={() => handleClick(1)}>Call us</button>
          </div>

          {showPhone === 1 && (
            <p className="phone">📞+ 8055781232</p>
          )}
        </div>

        {/* CARD 2 */}
        <div className="cards">
          <div className="top2">
            <h3>On-site Restaurant</h3>
          </div>

          <p>Delight your palate at the on-site restaurant...</p>

          <div className="bottom">
            <button onClick={() => handleClick(2)}>Call us</button>
          </div>

          {showPhone === 2 && (
            <p className="phone">📞 +91 98765 43210</p>
          )}
        </div>

        {/* CARD 3 */}
        <div className="cards">
          <div className="top3">
            <h3>Bonfire Nights</h3>
          </div>

          <p>Experience the magic of a bonfire night on the beach...</p>

          <div className="bottom">
            <button onClick={() => handleClick(3)}>Call us</button>
          </div>

          {showPhone === 3 && (
            <p className="phone">📞 +91 98765 43210</p>
          )}
        </div>

      </div>
    </main>
  );
}

export default Service;