import React, { useState } from 'react'
import { Link } from 'react-router-dom';
import './Header.css'
import { IoIosCall } from "react-icons/io";

const Header = () => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleMenu = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className="main-header">
            <div className="header-no">   
            </div>

            <div className="header">
                <div className="inner11">
                    <h1>Golden Sand Eco Resort</h1>
                </div>

                <div className="inner1">
                    <Link to="/"><h6>Home</h6></Link>
                    <Link to="/about"><p>About</p></Link>
                    <Link to="/rooms"><p>Rooms</p></Link>
                    <Link to={"/service"}><p>Service</p></Link>
                    <Link to={"/nearby"}><p>Nearby</p></Link>
                     <Link to={"/contact"}><p>Contact</p></Link>

                    {/* <p>Service</p> */}
                </div>
                <div className="bar">
                    <div className="menu-icon" onClick={toggleMenu}>
                        ☰
                    </div>
                    <nav className={`nav-menu ${isOpen ? 'open' : ''}`}>
                        <Link to="/" onClick={toggleMenu}>Home</Link>
                        <Link to="/rooms" onClick={toggleMenu}>Rooms</Link>
                        <Link to="/about" onClick={toggleMenu}>About</Link>
                        <Link to="/contact" onClick={toggleMenu}>Contact</Link>
                        <Link to="/service" onClick={toggleMenu}>Service</Link> 
                         <Link to="/nearby" onClick={toggleMenu}>Nearby</Link> 
                    </nav>
                </div>

            </div>

        </div>
    );
};

export default Header;
