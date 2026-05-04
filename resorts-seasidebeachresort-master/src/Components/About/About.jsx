import React from 'react';
import './About.css';

import outside1 from '../../assets/outside1.jpg';
import outside2 from '../../assets/outside2.jpg';
import outside3 from '../../assets/outside3.jpg';
import nightview from '../../assets/nightview.jpg';

import { IoIosCall } from "react-icons/io";

const About = () => {
  return (
    <div className="about">
      <div className="abt-imgs">
        <div className="abt-imgs1">
          <div className="abt-img1">
            <img src={outside1} alt="Room View" />
          </div>
          <div className="abt-img2">
            <img src={outside2} alt="Dining Area" />
          </div>
        </div>
        <div className="abt-imgs2">
          <div className="abt-img3">
            <img src={outside3} alt="Beachside" />
          </div>
          <div className="abt-img4">
            <img src={nightview} alt="Night View" />
          </div>
        </div>
      </div>

      <div className="abt-info">
        <div className="abt-info1">
          <h4>about Us ━━</h4>
          <h2>Welcome to Golden Sand Eco Resort</h2>
        </div>
        <div className="abt-info2">
          <p>
             Golden Sand Eco Resort is located on the main beach of Gokarna. We
            have AC and non-AC rooms available. We also serve food, and all
            facilities are provided at an affordable cost.
          </p>
          <p>
            The experience of the beachside in the evening and night is an
            amazing view with a colorful environment.
          </p>
          <p>For booking, click on the call button</p>
        </div>
        <div className="abt-info4">
          <IoIosCall className="iicon" />
          <a href="tel: 8055781232"> 8055781232</a>
        </div>
      </div>
    </div>
  );
};

export default About;
