import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav className="fixed top-0 w-full z-50 bg-cosmic-primary/80 backdrop-blur-md border-b border-cosmic-accent/20">
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-cosmic-accent font-orbitron">
            Cosmic Explorer
          </Link>
          
          <div className="flex space-x-8">
            <Link to="/" className="text-white hover:text-cosmic-accent transition-colors">
              Home
            </Link>
            <Link to="/solar-system" className="text-white hover:text-cosmic-accent transition-colors">
              Solar System
            </Link>
            <Link to="/dashboard" className="text-white hover:text-cosmic-accent transition-colors">
              Dashboard
            </Link>
            <Link to="/deep-space" className="text-white hover:text-cosmic-accent transition-colors">
              Deep Space
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;