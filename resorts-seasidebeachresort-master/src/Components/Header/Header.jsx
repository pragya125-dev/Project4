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
                <IoIosCall className="top-icon" />
                <span>Template theme • 24/7 support</span>
            </div>

            <div className="header">
                <div className="inner11">
                    <img src="/logo.svg" alt="Golden Sand Eco Resort logo" className="header-logo" />
                    <div className="header-title">
                        <h1>Golden Sand Eco Resort</h1>
                        <p className="header-tag">Luxury beach resort theme</p>
                    </div>
                </div>

                <div className="inner1">
                    <Link to="/"><p>Home</p></Link>
                    <Link to="/about"><p>About</p></Link>
                    <Link to="/rooms"><p>Rooms</p></Link>
                    <Link to="/service"><p>Services</p></Link>
                    <Link to="/nearby"><p>Nearby</p></Link>
                    <Link to="/contact"><p>Contact</p></Link>
                    <Link to="/book"><p>Book</p></Link>
                    <Link to="/dashboard"><p>Dashboard</p></Link>
                    <Link to="/admin/login"><p>Admin</p></Link>
                </div>
                <div className="bar">
                    <div className="menu-icon" onClick={toggleMenu}>
                        ☰
                    </div>
                    <nav className={`nav-menu ${isOpen ? 'open' : ''}`}>
                        <Link to="/" onClick={toggleMenu}>Home</Link>
                        <Link to="/rooms" onClick={toggleMenu}>Rooms</Link>
                        <Link to="/about" onClick={toggleMenu}>About</Link>
                        <Link to="/service" onClick={toggleMenu}>Services</Link>
                        <Link to="/nearby" onClick={toggleMenu}>Nearby</Link>
                        <Link to="/contact" onClick={toggleMenu}>Contact</Link>
                        <Link to="/book" onClick={toggleMenu}>Book</Link>
                        <Link to="/dashboard" onClick={toggleMenu}>Dashboard</Link>
                        <Link to="/admin/login" onClick={toggleMenu}>Admin</Link>
                    </nav>
                </div>

            </div>

        </div>
    );
};

export default Header;
