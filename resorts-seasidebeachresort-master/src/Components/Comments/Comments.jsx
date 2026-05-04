import React, { useEffect, useRef } from "react";
import './Comments.css';

// Importing local images
import PankajImage from '../../assets/Pankaj Bagul.png';
import NitinImage from '../../assets/Nitin Bhartia.png';
import ShalineeImage from '../../assets/Shalinee Shekhar.png';
import AudrinImage from '../../assets/Audrin Phillips.png';

const commentsData = [
  {
    text: "One of the best places to enjoy your holiday at Gokarna. Very nice resort, located just near the sea so you will get a beautiful view from your room. On top of all the best thing about this place is the owner Mr. Satish. He is a gem",
    image: PankajImage,
    name: "Pankaj Bagul"
  },
  {
    text: "Stayed here for one night yesterday. Reaching this place is quite tough. You need to get down some 200mts away and then walk on the beach to reach this property",
    image: NitinImage,
    name: "Nitin Bhartia"
  },
  {
    text: "Rooms are smaller in size but very clean. However, no table or cupboard is given to put the luggage. You need to put everything on ground. The owner is very rude but the service staffs are very friendly. You just need to call them",
    image: ShalineeImage,
    name: "Shalinee Shekhar"
  },
  {
    text: "We had been here twice in 02 years. The rooms, service and ambience is very nice. The owners and staff are very kind and helpful. Very safe and best option for budget travelers, looking for a peaceful vacation.",
    image: AudrinImage,
    name: "Audrin Phillips"
  }
];

const Comments = () => {
  const scrollRef = useRef(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    const slideWidth = 380; // Includes gap
    const scrollInterval = 6000; // 6 seconds

    const intervalId = setInterval(() => {
      container.scrollBy({ left: slideWidth, behavior: 'smooth' });

      // Reset scroll when at end
      setTimeout(() => {
        if (container.scrollLeft >= container.scrollWidth - container.clientWidth) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        }
      }, 500);
    }, scrollInterval);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <div className="about10">
      <div className="text">
        <h4>Our Clients Say!!!</h4>
      </div>

      <div className="scroll-wrapper-outer">
        <div className="scroll-wrapper" ref={scrollRef}>
          <div className="scroll-track">
            {[...commentsData, ...commentsData].map((comment, index) => (
              <div className="comment-card" key={index}>
                <img
                  className="quote-icon"
                  src="https://cdn.prod.website-files.com/621c2ce3508fa63a57104440/62bb1557720a3d4b2cf06d24_quote.svg"
                  alt="quote"
                />
                <p className="comment-text">{comment.text}</p>
                <div className="profile">
                  <img src={comment.image} alt={comment.name} />
                  <h4>{comment.name}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comments;
