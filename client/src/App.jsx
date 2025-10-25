import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import SolarSystemExplorer from './pages/SolarSystemExplorer';
import PlanetPage from './pages/PlanetPage';
import Dashboard from './pages/Dashboard';
import DeepSpace from './pages/DeepSpace';
import Navbar from './components/ui/Navbar';

function App() {
  return (
    <Router>
      <div className="min-h-screen cosmic-bg">
        <Navbar />
         <main className="pt-16"> 
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/solar-system" element={<SolarSystemExplorer />} />
          <Route path="/planet/:name" element={<PlanetPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/deep-space" element={<DeepSpace />} />
        </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;