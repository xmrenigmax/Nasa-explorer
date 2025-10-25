// components/Navbar.jsx - Mobile Responsive
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home'},
    { path: '/solar-system', label: 'Solar System'},
    { path: '/deep-space', label: 'DeepSpace' },
    { path: '/dashboard', label: 'Dashboard'},
  ];

  return (
    <nav className="bg-black/80 backdrop-blur-lg border-b border-cosmic-accent/30 fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 md:h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="font-orbitron font-bold text-white text-lg md:text-xl bg-gradient-to-r from-cosmic-accent to-purple-500 bg-clip-text text-transparent">
              Cosmic Explorer
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-4 py-2 rounded-lg transition-all duration-300 font-orbitron text-sm ${
                  location.pathname === item.path
                    ? 'bg-cosmic-accent text-white shadow-lg'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-gray-300 hover:text-white p-2 rounded-lg hover:bg-white/10 transition-all duration-300 touch-button"
          >
            <div className="w-6 h-6 flex items-center justify-center">
              {isMenuOpen ? '✕' : '☰'}
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-black/95 backdrop-blur-xl border-t border-cosmic-accent/20">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex items-center px-4 py-3 rounded-lg transition-all duration-300 font-orbitron text-base touch-button ${
                    location.pathname === item.path
                      ? 'bg-cosmic-accent text-white shadow-lg'
                      : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;