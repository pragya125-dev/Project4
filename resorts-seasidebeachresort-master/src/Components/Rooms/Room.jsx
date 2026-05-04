import React from "react";
import "./Room.css";
import sroom1 from '../../assets/sroom1.jpg'
import sroom2 from '../../assets/sroom2.jpg'
import sroom3 from '../../assets/sroom3.jpg'
import sroom4 from '../../assets/sroom4.jpg'

const Room = () => {
  return (
    <div className="rooms-container">
      <p className="ourrooms">━━ Our Rooms ━━</p>
      <h2>Rooms</h2>

      <div className="rooms">
        <div className="room-card">
          <div className="subrooms2">
           <img src={sroom1} alt="bb"/>
          </div>
          <div className="subrooms1">
            <p>Dormitory</p>
            <h5>6 Beds, AC, Hot Water</h5>
            <h3>Check-in 11:00 AM · Checkout 10:00 AM</h3>
          </div>
        </div>

        <div className="room-card">
          <div className="subrooms2">
             <img src={sroom2} alt="bb"/>
          </div>
          <div className="subrooms1">
            <p>AC Rooms</p>
            <h5>Triple occupancy, Hot Water</h5>
            <h3>Check-in 11:00 AM · Checkout 10:00 AM</h3>
          </div>
        </div>

        <div className="room-card">
          <div className="subrooms2">
             <img src={sroom3} alt="bb"/>
          </div>
          <div className="subrooms1">
            <p>AC Rooms</p>
            <h5>Double occupancy, Fan, Hot Water</h5>
            <h3>Check-in 11:00 AM · Checkout 10:00 AM</h3>
          </div>
        </div>

        <div className="room-card">
          <div className="subrooms2">
             <img src={sroom4} alt="bb"/>
          </div>
          <div className="subrooms1">
            <p>AC Dormitory</p>
            <h5>5 Beds, Fan, Hot Water</h5>
            <h3>Check-in 11:00 AM · Checkout 10:00 AM</h3>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Room;