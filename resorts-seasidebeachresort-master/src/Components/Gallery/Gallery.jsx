import React from "react";
import { motion } from "framer-motion";
import "./Gallery.css";

// Import images from assets folder
// import os1 from "../../assets/os1.jpg";
// import os5 from "../../assets/os5.jpg";
// import os3 from "../../assets/os3.jpeg";
// import os2 from "../../assets/os2.jpg";
// import food1 from "../../assets/food1.jpg";
// import food3 from "../../assets/food3.jpg";
// import room2 from "../../assets/room2.jpeg";
// import room4 from "../../assets/room4.jpg";
// import os7 from "../../assets/os7.jpg";
// import washroom1 from "../../assets/washroom1.jpg";
// import os9 from "../../assets/os9.jpg";
// import room5 from "../../assets/room5.jpg";


import outside1 from "../../assets/outside1.jpg";
import outside2 from "../../assets/outside2.jpg"
import outside3 from '../../assets/outside3.jpg'
import snacks from '../../assets/snacks.jpg'
import meals from '../../assets/meals.jpg'
import room from '../../assets/room.jpg'
import roomss from '../../assets/roomss.jpg'
import nightview from '../../assets/nightview.jpg'
import bed from '../../assets/bed.jpg'
import party from '../../assets/party.jpg'
import washroom from '../../assets/washroom.jpg'



// Local images array
const images = [
  outside1,
  outside2,
  outside3,
  // os2,
  snacks,
  meals,
  room,
  roomss,
  nightview,
  bed,
  party,
  washroom,
];

const Gallery = () => {
  return (
    <div className="gallery-container">
      <h6>━━ Our Gallery ━━</h6>
      <h2>Gallery</h2>
      <div className="gallery">
        {images.map((src, index) => (
          <motion.div
            key={index}
            className="gallery-item"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: index * 0.2 }}
            viewport={{ once: true }}
          >
            <img src={src} alt={`gallery-${index + 1}`} />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Gallery;
