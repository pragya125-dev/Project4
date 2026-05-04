import React from "react";
import './Banner.css';
import goldensand from '../../assets/goldensand.png';

const Banner = () => {
    return (
        <div className="Image">
            <img src={goldensand} alt="Outside View" />
        </div>
    );
};

export default Banner;
