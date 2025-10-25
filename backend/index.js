const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: [
    'http://localhost:5173', // Your Vite dev server
    'http://127.0.0.1:5173', // Alternative localhost
    'https://nasa-explorer-backend-gamma.vercel.app' // Your backend itself
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json());

const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';

// =====================
// 🪐 ENHANCED PLANET DATA
// =====================

const planetData = {
  mercury: {
    name: "Mercury",
    type: "Terrestrial",
    diameter: "4,879 km",
    distanceFromSun: "57.9 million km",
    funFact: "Mercury has no atmosphere to retain heat, so temperatures swing from 430°C to -180°C!",
    missions: ["MESSENGER", "Mariner 10", "BepiColombo"],
    imageSearch: "mercury planet nasa"
  },
  venus: {
    name: "Venus", 
    type: "Terrestrial",
    diameter: "12,104 km",
    distanceFromSun: "108.2 million km", 
    funFact: "Venus spins backwards and a day there is longer than a year!",
    missions: ["Magellan", "Pioneer Venus", "Akatsuki"],
    imageSearch: "venus planet nasa"
  },
  earth: {
    name: "Earth",
    type: "Terrestrial", 
    diameter: "12,742 km",
    distanceFromSun: "149.6 million km",
    funFact: "Earth is the only planet known to support life - and the only one with liquid water on the surface!",
    missions: ["ISS", "Hubble", "James Webb"],
    imageSearch: "earth from space nasa"
  },
  mars: {
    name: "Mars",
    type: "Terrestrial",
    diameter: "6,779 km", 
    distanceFromSun: "227.9 million km",
    funFact: "Mars has the largest volcano in the solar system - Olympus Mons, which is 3x taller than Everest!",
    missions: ["Perseverance", "Curiosity", "Opportunity", "Spirit"],
    imageSearch: "mars planet nasa"
  },
  jupiter: {
    name: "Jupiter",
    type: "Gas Giant", 
    diameter: "139,820 km",
    distanceFromSun: "778.5 million km",
    funFact: "Jupiter's Great Red Spot is a storm that's been raging for over 400 years!",
    missions: ["Juno", "Galileo", "Voyager"],
    imageSearch: "jupiter planet nasa"
  },
  saturn: {
    name: "Saturn",
    type: "Gas Giant",
    diameter: "116,460 km",
    distanceFromSun: "1.4 billion km", 
    funFact: "Saturn's rings are made of ice and rock particles, some as small as dust and some as large as mountains!",
    missions: ["Cassini", "Voyager"],
    imageSearch: "saturn planet nasa"
  },
  uranus: {
    name: "Uranus",
    type: "Ice Giant",
    diameter: "50,724 km",
    distanceFromSun: "2.9 billion km",
    funFact: "Uranus rotates on its side - it's the only planet that rotates parallel to the plane of its orbit!",
    missions: ["Voyager 2"],
    imageSearch: "uranus planet nasa" 
  },
  neptune: {
    name: "Neptune",
    type: "Ice Giant", 
    diameter: "49,244 km",
    distanceFromSun: "4.5 billion km",
    funFact: "Neptune has the strongest winds in the solar system - reaching 2,100 km/h!",
    missions: ["Voyager 2"],
    imageSearch: "neptune planet nasa"
  }
};

// =====================
// 🏠 SOLAR SYSTEM ENDPOINTS  
// =====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Cosmic Explorer Backend Running!', timestamp: new Date() });
});

// Get all planets
app.get('/api/planets', (req, res) => {
  res.json(planetData);
});

// Enhanced planetary data with NASA imagery
app.get('/api/planet/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const planet = planetData[name.toLowerCase()];
    
    if (!planet) {
      return res.status(404).json({ error: 'Planet not found' });
    }

    // Fetch NASA images for this planet
    const imageResponse = await axios.get(
      `https://images-api.nasa.gov/search?q=${planet.imageSearch}&media_type=image`
    );

    // Get APOD in case it's related to this planet
    const apodResponse = await axios.get(
      `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`
    );

    const enhancedPlanet = {
      ...planet,
      images: imageResponse.data.collection.items.slice(0, 10), // Top 10 images
      dailyImage: apodResponse.data,
      nasaData: {
        apod: `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`,
        imageSearch: `https://images-api.nasa.gov/search?q=${planet.imageSearch}`
      }
    };

    res.json(enhancedPlanet);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch planet data' });
  }
});

// APOD endpoint - USE ONLY CURRENT NASA API IMAGES
app.get('/api/apod', async (req, res) => {
  console.log('=== APOD ENDPOINT CALLED ===');
  
  const makeRequest = async (apiKey, attempt = 1) => {
    try {
      console.log(`Attempt ${attempt} with key: ${apiKey === 'DEMO_KEY' ? 'DEMO_KEY' : 'Personal Key'}`);
      
      const response = await axios.get(
        `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`,
        { 
          timeout: 8000,
          headers: {
            'User-Agent': 'CosmicExplorer/1.0'
          }
        }
      );
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  try {
    // Try personal key first
    const response = await makeRequest(NASA_API_KEY, 1);
    console.log('NASA API Response Status:', response.status);
    console.log('Current APOD Image URL:', response.data.url);
    
    // Return NASA's CURRENT image URL
    res.json(response.data);
    
  } catch (firstError) {
    console.error('First attempt failed:', firstError.message);
    
    try {
      // Try DEMO_KEY
      console.log('Trying DEMO_KEY...');
      const fallbackResponse = await makeRequest('DEMO_KEY', 2);
      console.log('DEMO_KEY fallback successful!');
      console.log('Current APOD Image URL:', fallbackResponse.data.url);
      
      res.json(fallbackResponse.data);
      
    } catch (fallbackError) {
      console.error('DEMO_KEY also failed:', fallbackError.message);
      
      // Final fallback: Use reliable Unsplash space images
      const spaceImages = [
        {
          url: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
          title: "The Milky Way Galaxy",
          explanation: "A stunning view of our Milky Way galaxy filled with stars and cosmic dust.",
          copyright: "Unsplash"
        },
        {
          url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
          title: "Solar Eclipse", 
          explanation: "A breathtaking solar eclipse showing the corona of the sun.",
          copyright: "Unsplash"
        }
      ];
      
      console.log('Using Unsplash fallback images');
      const randomImage = spaceImages[Math.floor(Math.random() * spaceImages.length)];
      
      res.json({
        title: randomImage.title,
        url: randomImage.url,
        explanation: randomImage.explanation,
        date: new Date().toISOString().split('T')[0],
        copyright: randomImage.copyright,
        note: "Using fallback - NASA isn't updating it as of this moment"
      });
    }
  }
});

// Mars Rover Photos
app.get('/api/mars-photos/:rover', async (req, res) => {
  try {
    const { rover } = req.params;
    const response = await axios.get(
      `https://api.nasa.gov/mars-photos/api/v1/rovers/${rover}/latest_photos?api_key=${NASA_API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch Mars photos' });
  }
});

// =====================
// 📊 DASHBOARD ENDPOINTS
// =====================

// Near Earth Objects (Asteroids)
app.get('/api/neo', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const response = await axios.get(
      `https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&api_key=${NASA_API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch NEO data' });
  }
});

// Space Weather (DONKI) - Solar Flares
app.get('/api/space-weather', async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const formattedDate = startDate.toISOString().split('T')[0];
    
    const response = await axios.get(
      `https://api.nasa.gov/DONKI/FLR?startDate=${formattedDate}&api_key=${NASA_API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch space weather' });
  }
});

// Earth Imagery (EPIC)
app.get('/api/earth', async (req, res) => {
  try {
    const response = await axios.get(
      `https://api.nasa.gov/EPIC/api/natural?api_key=${NASA_API_KEY}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch Earth imagery' });
  }
});

// =====================
// 🔭 DEEP SPACE ENDPOINTS
// =====================

// Exoplanet Data
app.get('/api/exoplanets', async (req, res) => {
  try {
    const response = await axios.get(
      `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+pl_name,pl_discmethod,pl_orbper,pl_rade,pl_bmasse,pl_eqt,st_dist+from+pscomppars+where+pl_rade+is+not+null&format=json`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch exoplanet data' });
  }
});

// NASA Image and Video Library Search
app.get('/api/search', async (req, res) => {
  try {
    const { q, media_type = 'image' } = req.query;
    const response = await axios.get(
      `https://images-api.nasa.gov/search?q=${q || 'nebula'}&media_type=${media_type}`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search NASA library' });
  }
});

// Deep space categories with better search terms
app.get('/api/deep-space/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const categories = {
      'nebula': 'nebula hubble',
      'galaxy': 'andromeda galaxy', 
      'black-hole': 'black hole telescope',
      'supernova': 'supernova explosion',
      'hubble': 'hubble deep field',
      'webb': 'james webb telescope',
      'star-cluster': 'star cluster'
    };
    
    const searchTerm = categories[category] || category;
    const response = await axios.get(
      `https://images-api.nasa.gov/search?q=${searchTerm}&media_type=image`
    );
    res.json(response.data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deep space data' });
  }
});

// =====================
// 🛰️ MISSION DATA
// =====================

// Enhanced mission data
app.get('/api/missions', async (req, res) => {
  try {
    const missions = {
      active: [
        { 
          name: 'Perseverance', 
          location: 'Mars', 
          type: 'Rover',
          launchDate: '2020-07-30',
          status: 'Active',
          image: 'https://images-api.nasa.gov/search?q=perseverance rover'
        },
        { 
          name: 'James Webb Space Telescope', 
          location: 'L2 Point', 
          type: 'Telescope',
          launchDate: '2021-12-25', 
          status: 'Active',
          image: 'https://images-api.nasa.gov/search?q=james webb first images'
        },
        { 
          name: 'International Space Station', 
          location: 'Low Earth Orbit', 
          type: 'Space Station',
          launchDate: '1998-11-20',
          status: 'Active',
          image: 'https://images-api.nasa.gov/search?q=international space station'
        },
        { 
          name: 'Juno', 
          location: 'Jupiter', 
          type: 'Orbiter',
          launchDate: '2011-08-05',
          status: 'Active', 
          image: 'https://images-api.nasa.gov/search?q=juno jupiter'
        }
      ]
    };
    res.json(missions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch mission data' });
  }
});

// Image validation endpoint
app.get('/api/validate-image', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }

    const response = await axios.head(url, { timeout: 5000 });
    
    res.json({
      valid: response.status === 200,
      contentType: response.headers['content-type'],
      contentLength: response.headers['content-length']
    });
    
  } catch (error) {
    res.json({
      valid: false,
      error: error.message
    });
  }
});

// Simple connectivity test
app.get('/api/test', async (req, res) => {
  try {
    // Test basic HTTP connectivity
    const testResponse = await axios.get('https://httpbin.org/get', { timeout: 5000 });
    res.json({ 
      status: 'Network connectivity OK',
      httpbinStatus: testResponse.status 
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'Network issues',
      error: error.message 
    });
  }
});

// Test endpoint with small, fast image
// Simple test with KNOWN WORKING image
app.get('/api/test-image', (req, res) => {
  // Direct response without proxy to test basic functionality
  res.json({
    message: "Backend is working!",
    testImage: "https://apod.nasa.gov/apod/image/2401/OrionCore_HubbleOstling_2000.jpg",
    timestamp: new Date()
  });
});

// Image proxy endpoint 
app.get('/api/image-proxy', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'URL parameter required' });
    }

    console.log('Proxying image:', url);
    
    const response = await axios.get(url, {
      responseType: 'stream',
      timeout: 20000, // 20 seconds
      headers: {
        'User-Agent': 'CosmicExplorer/1.0'
      }
    });

    // Set CORS headers to allow frontend to load images
    res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=86400');
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    
    response.data.pipe(res);
    
  } catch (error) {
    console.error('Image proxy failed:', error.message);
    
    // Serve a simple placeholder image
    res.set('Content-Type', 'image/svg+xml');
    res.send(`
      <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#0f0f23"/>
        <text x="50%" y="50%" text-anchor="middle" fill="#4cc9f0" font-family="Arial" font-size="16">
          NASA Image Loading...
        </text>
      </svg>
    `);
  }
});

app.listen(PORT, () => {
  console.log(`🚀 COSMIC EXPLORER BACKEND RUNNING on port ${PORT}`);
  console.log(`📡 ENDPOINTS AVAILABLE:`);
  console.log(`   All planets: http://localhost:${PORT}/api/planets`);
  console.log(`   Mercury: http://localhost:${PORT}/api/planet/mercury`);
  console.log(`   Mars: http://localhost:${PORT}/api/planet/mars`);
  console.log(`   Jupiter: http://localhost:${PORT}/api/planet/jupiter`);
  console.log(`   APOD: http://localhost:${PORT}/api/apod`);
  console.log(`   Exoplanets: http://localhost:${PORT}/api/exoplanets`);
  console.log(`   Nebula: http://localhost:${PORT}/api/deep-space/nebula`);
  console.log(`   Search: http://localhost:${PORT}/api/search?q=black%20hole`);
});

module.exports = app;