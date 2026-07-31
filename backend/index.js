const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Enhanced error logging
const logError = (context, error) => {
  console.error(`${context}:`, {
    message: error.message,
    code: error.code,
    response: error.response?.status,
    url: error.config?.url
  });
};

// Origins must be listed without a trailing slash or they will never match.
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'https://nasa-explorer-backend-gamma.vercel.app',
    'https://nasa-explorer-frontend-henna.vercel.app'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(express.json());

const NASA_API_KEY = process.env.NASA_API_KEY || 'DEMO_KEY';

// Absolute base URL for this API, so responses can hand the client links that
// resolve correctly from a different origin. Honours the proxy headers Vercel sets.
const apiBaseUrl = (req) => {
  const proto = req.headers['x-forwarded-proto'] || req.protocol;
  const host = req.headers['x-forwarded-host'] || req.get('host');
  return `${proto}://${host}`;
};

// =====================
// ENHANCED PLANET DATA
// =====================


const planetData = {
  mercury: {
    name: "Mercury",
    type: "Terrestrial",
    diameter: "4,879 km",
    radius: "2,440 km",
    mass: "3.30 × 10²³ kg",
    density: "5.43 g/cm³",
    gravity: "3.7 m/s²",
    escapeVelocity: "4.3 km/s",
    distanceFromSun: "57.9 million km",
    orbitalPeriod: "88 Earth days",
    rotationPeriod: "59 Earth days",
    averageTemperature: "167°C",
    temperatureRange: "-173°C to 427°C",
    atmosphere: "Thin exosphere: oxygen, sodium, hydrogen, helium",
    composition: "Iron core (60%), silicate mantle and crust",
    magneticField: "Weak global magnetic field",
    moons: 0,
    rings: "No",
    axialTilt: "0.034°",
    discovery: "Known since ancient times",
    orbitalSpeed: "47.4 km/s",
    orbitalEccentricity: "0.2056",
    surfacePressure: "Almost zero",
    albedo: "0.088",
    funFacts: [
      "Mercury has no atmosphere to retain heat, so temperatures swing from 430°C to -180°C!",
      "A day on Mercury (sunrise to sunrise) takes 176 Earth days!",
      "Mercury is shrinking as its iron core cools and contracts",
      "It's the second densest planet after Earth despite being small"
    ],
    notableFeatures: [
      "Caloris Basin - one of the largest impact basins in the solar system",
      "Weird Terrain - chaotic landscape opposite Caloris Basin",
      "Ice in polar craters - water ice in permanently shadowed craters",
      "Lobate scarps - giant cliffs from planetary contraction"
    ],
    missions: [
      { 
        name: "Mariner 10", 
        year: "1974-1975", 
        type: "Flyby", 
        achievements: "First spacecraft to visit Mercury, mapped 45% of surface",
        status: "Completed"
      },
      { 
        name: "MESSENGER", 
        year: "2011-2015", 
        type: "Orbiter", 
        achievements: "First to orbit Mercury, mapped 100% of surface, discovered water ice",
        status: "Completed"
      },
      { 
        name: "BepiColombo", 
        year: "2025", 
        type: "Orbiter", 
        achievements: "Studying magnetosphere, surface composition, and interior structure",
        status: "En route"
      }
    ],
    imageSearch: "mercury planet nasa messenger",
    color: "#8C7853"
  },
  venus: {
    name: "Venus",
    type: "Terrestrial",
    diameter: "12,104 km",
    radius: "6,052 km",
    mass: "4.87 × 10²⁴ kg",
    density: "5.24 g/cm³",
    gravity: "8.87 m/s²",
    escapeVelocity: "10.36 km/s",
    distanceFromSun: "108.2 million km",
    orbitalPeriod: "225 Earth days",
    rotationPeriod: "243 Earth days (retrograde)",
    averageTemperature: "464°C",
    temperatureRange: "437°C to 497°C",
    atmosphere: "96.5% CO₂, 3.5% N₂, thick clouds of sulfuric acid",
    composition: "Iron core, rocky mantle, basaltic crust with volcanic features",
    magneticField: "Induced magnetic field (very weak)",
    moons: 0,
    rings: "No",
    axialTilt: "177.3°",
    discovery: "Known since ancient times",
    orbitalSpeed: "35.0 km/s",
    orbitalEccentricity: "0.0067",
    surfacePressure: "92 bar (like 900m underwater)",
    albedo: "0.76",
    funFacts: [
      "Venus spins backwards and a day there is longer than a year!",
      "Surface pressure is 92 times Earth's - like being 900m underwater",
      "Venus is the hottest planet despite Mercury being closer to the Sun",
      "It's often called Earth's 'sister planet' due to similar size and mass"
    ],
    notableFeatures: [
      "Maxwell Montes - highest mountains (11 km high)",
      "Volcanic plains - covering about 80% of surface",
      "Coronae - circular volcanic features unique to Venus",
      "Tesserae - highly deformed terrain suggesting tectonic activity"
    ],
    missions: [
      { 
        name: "Venera program", 
        year: "1961-1984", 
        type: "Landers/Orbiters", 
        achievements: "First to land on another planet, first photos from surface",
        status: "Completed"
      },
      { 
        name: "Magellan", 
        year: "1990-1994", 
        type: "Orbiter", 
        achievements: "Mapped 98% of surface with radar through thick clouds",
        status: "Completed"
      },
      { 
        name: "Akatsuki", 
        year: "2015-present", 
        type: "Orbiter", 
        achievements: "Studying atmosphere dynamics and weather patterns",
        status: "Active"
      }
    ],
    imageSearch: "venus planet nasa magellan",
    color: "#FFC649"
  },
  earth: {
    name: "Earth",
    type: "Terrestrial",
    diameter: "12,742 km",
    radius: "6,371 km",
    mass: "5.97 × 10²⁴ kg",
    density: "5.51 g/cm³",
    gravity: "9.8 m/s²",
    escapeVelocity: "11.2 km/s",
    distanceFromSun: "149.6 million km",
    orbitalPeriod: "365.25 days",
    rotationPeriod: "23.93 hours",
    averageTemperature: "15°C",
    temperatureRange: "-89°C to 58°C",
    atmosphere: "78% N₂, 21% O₂, 0.9% Ar, 0.04% CO₂",
    composition: "Iron-nickel core, silicate mantle, crust with tectonic plates",
    magneticField: "Strong global magnetic field",
    moons: 1,
    rings: "No",
    axialTilt: "23.44°",
    discovery: "Our home planet",
    orbitalSpeed: "29.8 km/s",
    orbitalEccentricity: "0.0167",
    surfacePressure: "1.013 bar",
    albedo: "0.30",
    funFacts: [
      "Earth is the only planet known to support life - and the only one with liquid water on the surface!",
      "71% of Earth's surface is covered in water",
      "Earth's atmosphere protects us from meteoroids and solar radiation",
      "We're the densest planet in the solar system"
    ],
    notableFeatures: [
      "Oceans - covering most of the surface with average depth of 3.7km",
      "Himalayas - tallest mountain range with Mount Everest (8.85km)",
      "Amazon Rainforest - largest tropical rainforest",
      "Mariana Trench - deepest ocean trench (11km deep)"
    ],
    missions: [
      { 
        name: "International Space Station", 
        year: "1998-present", 
        type: "Space Station", 
        achievements: "Continuous human presence in space since 2000, microgravity research",
        status: "Active"
      },
      { 
        name: "Hubble Space Telescope", 
        year: "1990-present", 
        type: "Telescope", 
        achievements: "Revolutionized astronomy with deep space images spanning 30+ years",
        status: "Active"
      },
      { 
        name: "James Webb Space Telescope", 
        year: "2021-present", 
        type: "Telescope", 
        achievements: "Infrared observatory studying early universe and exoplanet atmospheres",
        status: "Active"
      }
    ],
    imageSearch: "earth from space nasa blue marble",
    color: "#6B93D6"
  },
  mars: {
    name: "Mars",
    type: "Terrestrial",
    diameter: "6,779 km",
    radius: "3,390 km",
    mass: "6.42 × 10²³ kg",
    density: "3.93 g/cm³",
    gravity: "3.71 m/s²",
    escapeVelocity: "5.03 km/s",
    distanceFromSun: "227.9 million km",
    orbitalPeriod: "687 Earth days",
    rotationPeriod: "24.6 hours",
    averageTemperature: "-65°C",
    temperatureRange: "-153°C to 20°C",
    atmosphere: "95% CO₂, 2.7% N₂, 1.6% Ar, 0.13% O₂",
    composition: "Iron-rich core, silicate mantle, crust with iron oxide (rust)",
    magneticField: "Localized remnant magnetic fields",
    moons: 2,
    rings: "No",
    axialTilt: "25.19°",
    discovery: "Known since ancient times",
    orbitalSpeed: "24.1 km/s",
    orbitalEccentricity: "0.0935",
    surfacePressure: "0.006 bar",
    albedo: "0.17",
    funFacts: [
      "Mars has the largest volcano in the solar system - Olympus Mons, which is 3x taller than Everest!",
      "Mars has seasons like Earth due to its similar axial tilt",
      "Valles Marineris is a canyon system that would stretch across the United States",
      "Mars appears red due to iron oxide (rust) on its surface"
    ],
    notableFeatures: [
      "Olympus Mons - largest volcano (21 km high, 600 km wide)",
      "Valles Marineris - enormous canyon system (4,000 km long, 7 km deep)",
      "Polar ice caps - water ice and frozen carbon dioxide",
      "Gale Crater - Curiosity rover landing site with evidence of past water"
    ],
    missions: [
      { 
        name: "Viking program", 
        year: "1976", 
        type: "Landers", 
        achievements: "First successful Mars landings, searched for life",
        status: "Completed"
      },
      { 
        name: "Opportunity", 
        year: "2004-2018", 
        type: "Rover", 
        achievements: "Operated for 15 years, longest Mars mission, found evidence of water",
        status: "Completed"
      },
      { 
        name: "Curiosity", 
        year: "2012-present", 
        type: "Rover", 
        achievements: "Studying habitability and geology, found organic molecules",
        status: "Active"
      },
      { 
        name: "Perseverance", 
        year: "2021-present", 
        type: "Rover", 
        achievements: "Collecting samples for future return, testing oxygen production",
        status: "Active"
      }
    ],
    imageSearch: "mars planet nasa rover",
    color: "#CD5C5C"
  },
  jupiter: {
    name: "Jupiter",
    type: "Gas Giant",
    diameter: "139,820 km",
    radius: "69,911 km",
    mass: "1.90 × 10²⁷ kg",
    density: "1.33 g/cm³",
    gravity: "24.79 m/s²",
    escapeVelocity: "59.5 km/s",
    distanceFromSun: "778.5 million km",
    orbitalPeriod: "11.86 Earth years",
    rotationPeriod: "9.93 hours",
    averageTemperature: "-110°C",
    temperatureRange: "-163°C to -121°C",
    atmosphere: "90% H₂, 10% He, traces of methane, ammonia, water vapor",
    composition: "Liquid metallic hydrogen core, molecular hydrogen envelope",
    magneticField: "Strongest in solar system (20,000x Earth's)",
    moons: 95,
    rings: "Faint ring system",
    axialTilt: "3.13°",
    discovery: "Known since ancient times",
    orbitalSpeed: "13.1 km/s",
    orbitalEccentricity: "0.0489",
    surfacePressure: "Unknown (gas giant)",
    albedo: "0.52",
    funFacts: [
      "Jupiter's Great Red Spot is a storm that's been raging for over 400 years!",
      "Jupiter is so massive that all other planets could fit inside it",
      "It has the shortest day of all planets at just under 10 hours",
      "Jupiter's moon Io is the most volcanically active world in solar system"
    ],
    notableFeatures: [
      "Great Red Spot - giant persistent storm larger than Earth",
      "Cloud bands - colorful atmospheric bands moving at different speeds",
      "Io - volcanic moon with hundreds of active volcanoes",
      "Europa - icy moon with subsurface ocean potentially habitable"
    ],
    missions: [
      { 
        name: "Voyager 1 & 2", 
        year: "1979", 
        type: "Flyby", 
        achievements: "First close-up images, discovered Jupiter's rings, active volcanoes on Io",
        status: "Completed"
      },
      { 
        name: "Galileo", 
        year: "1995-2003", 
        type: "Orbiter/Probe", 
        achievements: "First Jupiter orbiter, atmospheric probe, studied moons in detail",
        status: "Completed"
      },
      { 
        name: "Juno", 
        year: "2016-present", 
        type: "Orbiter", 
        achievements: "Studying interior structure, gravity field, magnetic field, polar regions",
        status: "Active"
      }
    ],
    imageSearch: "jupiter planet nasa juno",
    color: "#F0C78D"
  },
  saturn: {
    name: "Saturn",
    type: "Gas Giant",
    diameter: "116,460 km",
    radius: "58,232 km",
    mass: "5.68 × 10²⁶ kg",
    density: "0.687 g/cm³",
    gravity: "10.44 m/s²",
    escapeVelocity: "35.5 km/s",
    distanceFromSun: "1.4 billion km",
    orbitalPeriod: "29.46 Earth years",
    rotationPeriod: "10.7 hours",
    averageTemperature: "-140°C",
    temperatureRange: "-191°C to -130°C",
    atmosphere: "96% H₂, 3% He, traces of methane, ammonia",
    composition: "Rocky core, liquid metallic hydrogen, molecular hydrogen",
    magneticField: "Strong magnetic field",
    moons: 146,
    rings: "Prominent ring system",
    axialTilt: "26.73°",
    discovery: "Known since ancient times",
    orbitalSpeed: "9.7 km/s",
    orbitalEccentricity: "0.0565",
    surfacePressure: "Unknown (gas giant)",
    albedo: "0.47",
    funFacts: [
      "Saturn's rings are made of ice and rock particles, some as small as dust and some as large as mountains!",
      "Saturn is the only planet less dense than water - it would float in a giant bathtub!",
      "The rings are only about 10 meters thick but span 282,000 km",
      "Saturn's moon Titan has lakes of liquid methane and a thick atmosphere"
    ],
    notableFeatures: [
      "Ring system - composed mainly of water ice particles",
      "Hexagonal storm - persistent hexagonal cloud pattern at north pole",
      "Titan - only moon with substantial atmosphere, liquid lakes",
      "Enceladus - icy moon with water geysers and subsurface ocean"
    ],
    missions: [
      { 
        name: "Voyager 1 & 2", 
        year: "1980-1981", 
        type: "Flyby", 
        achievements: "First detailed ring studies, discovered complex ring structure",
        status: "Completed"
      },
      { 
        name: "Cassini-Huygens", 
        year: "2004-2017", 
        type: "Orbiter/Lander", 
        achievements: "Detailed ring and moon studies, Huygens landed on Titan",
        status: "Completed"
      }
    ],
    imageSearch: "saturn planet nasa cassini",
    color: "#E3B04B"
  },
  uranus: {
    name: "Uranus",
    type: "Ice Giant",
    diameter: "50,724 km",
    radius: "25,362 km",
    mass: "8.68 × 10²⁵ kg",
    density: "1.27 g/cm³",
    gravity: "8.87 m/s²",
    escapeVelocity: "21.3 km/s",
    distanceFromSun: "2.9 billion km",
    orbitalPeriod: "84 Earth years",
    rotationPeriod: "17.24 hours (retrograde)",
    averageTemperature: "-195°C",
    temperatureRange: "-224°C to -197°C",
    atmosphere: "83% H₂, 15% He, 2.3% methane",
    composition: "Icy mantle (water, ammonia, methane), rocky core",
    magneticField: "Tilted magnetic field (59° from rotation axis)",
    moons: 28,
    rings: "13 faint rings",
    axialTilt: "97.77°",
    discovery: "1781 by William Herschel",
    orbitalSpeed: "6.8 km/s",
    orbitalEccentricity: "0.0457",
    surfacePressure: "Unknown (ice giant)",
    albedo: "0.51",
    funFacts: [
      "Uranus rotates on its side - it's the only planet that rotates parallel to the plane of its orbit!",
      "A season on Uranus lasts 21 years due to its extreme tilt",
      "Uranus was the first planet discovered with a telescope",
      "It has the coldest atmosphere in the solar system"
    ],
    notableFeatures: [
      "Extreme axial tilt - essentially rolling around the Sun",
      "Faint ring system - discovered in 1977",
      "Ice giant composition - mostly 'icy' materials rather than gas",
      "Magnetic field - highly tilted and offset from center"
    ],
    missions: [
      { 
        name: "Voyager 2", 
        year: "1986", 
        type: "Flyby", 
        achievements: "Only spacecraft to visit Uranus, discovered 10 new moons and 2 rings",
        status: "Completed"
      }
    ],
    imageSearch: "uranus planet nasa voyager",
    color: "#4FD0E7"
  },
  neptune: {
    name: "Neptune",
    type: "Ice Giant",
    diameter: "49,244 km",
    radius: "24,622 km",
    mass: "1.02 × 10²⁶ kg",
    density: "1.64 g/cm³",
    gravity: "11.15 m/s²",
    escapeVelocity: "23.5 km/s",
    distanceFromSun: "4.5 billion km",
    orbitalPeriod: "165 Earth years",
    rotationPeriod: "16.11 hours",
    averageTemperature: "-200°C",
    temperatureRange: "-218°C to -200°C",
    atmosphere: "80% H₂, 19% He, 1.5% methane",
    composition: "Icy mantle (water, ammonia, methane), rocky core",
    magneticField: "Tilted magnetic field (47° from rotation axis)",
    moons: 16,
    rings: "6 faint rings",
    axialTilt: "28.32°",
    discovery: "1846 (predicted mathematically)",
    orbitalSpeed: "5.4 km/s",
    orbitalEccentricity: "0.0113",
    surfacePressure: "Unknown (ice giant)",
    albedo: "0.41",
    funFacts: [
      "Neptune has the strongest winds in the solar system - reaching 2,100 km/h!",
      "Neptune was the first planet located through mathematical predictions",
      "It takes 165 Earth years to orbit the Sun - one Neptunian year",
      "Neptune radiates more heat than it receives from the Sun"
    ],
    notableFeatures: [
      "Great Dark Spot - giant storm similar to Jupiter's Great Red Spot",
      "Strongest winds - supersonic wind speeds up to 2,100 km/h",
      "Triton - large moon with geysers and retrograde orbit",
      "Ring arcs - incomplete ring segments"
    ],
    missions: [
      { 
        name: "Voyager 2", 
        year: "1989", 
        type: "Flyby", 
        achievements: "Only spacecraft to visit Neptune, discovered Great Dark Spot and 6 new moons",
        status: "Completed"
      }
    ],
    imageSearch: "neptune planet nasa voyager",
    color: "#4B70DD"
  },
    pluto: {
    name: "Pluto",
    type: "Dwarf Planet",
    diameter: "2,376 km",
    radius: "1,188 km",
    mass: "1.30 × 10²² kg",
    density: "1.86 g/cm³",
    gravity: "0.62 m/s²",
    escapeVelocity: "1.21 km/s",
    distanceFromSun: "5.9 billion km",
    orbitalPeriod: "248 Earth years",
    rotationPeriod: "6.39 Earth days",
    averageTemperature: "-229°C",
    temperatureRange: "-240°C to -218°C",
    atmosphere: "Thin: nitrogen, methane, carbon monoxide (when close to Sun)",
    composition: "Rocky core, water ice mantle, nitrogen/methane ice surface",
    magneticField: "None detected",
    moons: 5,
    rings: "No",
    axialTilt: "122.5°",
    discovery: "1930 by Clyde Tombaugh",
    orbitalSpeed: "4.7 km/s",
    orbitalEccentricity: "0.2488",
    surfacePressure: "1 Pa (microbar) to 2.4 Pa",
    albedo: "0.49 to 0.66",
    funFacts: [
        "Pluto has a heart-shaped glacier called Tombaugh Regio that's larger than Texas!",
        "Pluto was considered the 9th planet for 76 years before being reclassified as a dwarf planet in 2006",
        "Pluto has blue skies and red snow - discovered by New Horizons mission",
        "A day on Pluto lasts 6.4 Earth days, and a year lasts 248 Earth years!",
        "Pluto's largest moon Charon is so big they form a binary system - both orbit a point between them"
    ],
    notableFeatures: [
        "Tombaugh Regio - giant heart-shaped nitrogen ice plain",
        "Sputnik Planitia - vast ice plain making up the 'heart'",
        "Water ice mountains - some as tall as 3,500 meters",
        "Charon - largest moon with canyons deeper than Grand Canyon",
        "Nitrogen glaciers - flowing ice that moves like glaciers on Earth"
    ],
    missions: [
        { 
        name: "New Horizons", 
        year: "2015", 
        type: "Flyby", 
        achievements: "First spacecraft to visit Pluto, revealed complex geology and atmosphere",
        status: "Extended mission"
        }
    ],
    imageSearch: "pluto dwarf planet nasa new horizons",
    color: "#C4A484"
    }
};

// =====================
// SOLAR SYSTEM ENDPOINTS  
// =====================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Cosmic Explorer Backend Running!', timestamp: new Date() });
});

// Get all planets
app.get('/api/planets', (req, res) => {
  res.json(planetData);
});

// Enhanced planetary data with NASA imagery - BETTER ERROR HANDLING
app.get('/api/planet/:name', async (req, res) => {
  try {
    const { name } = req.params;
    const planet = planetData[name.toLowerCase()];
    
    if (!planet) {
      return res.status(404).json({ error: 'Planet not found' });
    }

    let nasaImages = [];
    let dailyImage = null;

    // Fetch NASA images with better error handling
    try {
      const imageResponse = await axios.get(
        `https://images-api.nasa.gov/search?q=${planet.imageSearch}&media_type=image`,
        { timeout: 10000 }
      );
      nasaImages = imageResponse.data.collection?.items?.slice(0, 10) || [];
    } catch (imageError) {
      console.warn(`NASA image search failed for ${name}:`, imageError.message);
      // Continue without images - don't fail the whole request
    }

    // Fetch APOD with better error handling
    try {
      const apodResponse = await axios.get(
        `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`,
        { timeout: 8000 }
      );
      dailyImage = apodResponse.data;
    } catch (apodError) {
      console.warn(`APOD fetch failed for ${name}:`, apodError.message);
      // Continue without APOD
    }

    const enhancedPlanet = {
      ...planet,
      images: nasaImages,
      dailyImage: dailyImage,
      // Remove nasaData field to simplify response
    };

    res.json(enhancedPlanet);
  } catch (error) {
    logError(`Planet endpoint for ${req.params.name}`, error);
    res.status(500).json({
      error: 'Failed to fetch planet data',
      details: error.message
    });
  }
});

// Enhanced APOD with faster timeout and better fallbacks
app.get('/api/apod', async (req, res) => {
  console.log('=== APOD ENDPOINT CALLED ===');
  
  try {
    // Faster timeout for APOD
    const response = await axios.get(
      `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`,
      { 
        timeout: 8000, // Reduced from 15s to 8s
        headers: { 'User-Agent': 'CosmicExplorer/1.0' }
      }
    );
    
    console.log('APOD fetched successfully');
    res.json(response.data);
    
  } catch (error) {
    console.warn('APOD failed, using instant fallback:', error.message);
    
    // INSTANT fallback - no delay
    const fallbackImages = [
      {
        url: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        title: "Solar Eclipse Corona",
        explanation: "A breathtaking solar eclipse showing the sun's corona. This stunning celestial event occurs when the moon passes between Earth and the sun, completely blocking the sun's face.",
        copyright: "Unsplash/NASA Fallback",
        date: new Date().toISOString().split('T')[0],
        service_note: "NASA APOD service experiencing delays - showing instant fallback",
        media_type: "image"
      },
      {
        url: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
        title: "Milky Way Galaxy",
        explanation: "Our home galaxy, the Milky Way, stretches across the night sky filled with billions of stars. This fallback image showcases the cosmic beauty of our galactic neighborhood.",
        copyright: "Unsplash/NASA Fallback", 
        date: new Date().toISOString().split('T')[0],
        service_note: "NASA APOD service experiencing delays - showing instant fallback",
        media_type: "image"
      }
    ];
    
    const randomImage = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
    res.json(randomImage);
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
// DASHBOARD ENDPOINTS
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

// Space Weather with better error handling
app.get('/api/space-weather', async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    const formattedDate = startDate.toISOString().split('T')[0];
    
    const response = await axios.get(
      `https://api.nasa.gov/DONKI/FLR?startDate=${formattedDate}&api_key=${NASA_API_KEY}`,
      { timeout: 10000 }
    );
    
    // Filter for recent events only
    const recentEvents = response.data.filter(event => {
      const eventDate = new Date(event.startTime);
      const daysAgo = (new Date() - eventDate) / (1000 * 60 * 60 * 24);
      return daysAgo <= 7;
    });
    
    res.json(recentEvents.length > 0 ? recentEvents : []);
    
  } catch (error) {
    console.warn('Space weather fetch failed:', error.message);
    // Return empty array instead of error
    res.json([]);
  }
});

// Enhanced Earth Imagery with proper image proxy
app.get('/api/earth', async (req, res) => {
  try {
    console.log('Fetching Earth imagery from NASA EPIC...');
    
    const response = await axios.get(
      `https://api.nasa.gov/EPIC/api/natural?api_key=${NASA_API_KEY}`,
      { timeout: 10000 }
    );
    
    console.log('Earth imagery data fetched successfully');
    
    // Enhance data with proper image URLs
    const enhancedData = response.data.map(item => ({
      ...item,
      // Use our proxy for images to avoid CORS issues
      // Absolute, because the client is served from a different origin and a
      // relative path would resolve against the frontend instead of the API.
      imageUrl: `${apiBaseUrl(req)}/api/earth-image-proxy?date=${item.date.split(' ')[0]}&image=${item.image}`,
      thumbnailUrl: `${apiBaseUrl(req)}/api/earth-image-proxy?date=${item.date.split(' ')[0]}&image=${item.image}&type=thumb`
    }));
    
    res.json(enhancedData);
    
  } catch (error) {
    console.warn('Earth imagery failed, using enhanced fallback:', error.message);
    
    // Enhanced fallback with Unsplash Earth images (no CORS issues)
    const fallbackEarthImages = [
      {
        identifier: "fallback_earth_1",
        caption: "Blue Marble - Earth from Space",
        date: new Date().toISOString(),
        image: "earth_1",
        imageUrl: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        version: "2.0",
        service_note: "NASA EPIC temporarily unavailable - showing enhanced fallback"
      },
      {
        identifier: "fallback_earth_2", 
        caption: "Earth's Atmosphere from Space",
        date: new Date().toISOString(),
        image: "earth_2",
        imageUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=2000&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80",
        version: "2.0",
        service_note: "NASA EPIC temporarily unavailable - showing enhanced fallback"
      }
    ];
    
    res.json(fallbackEarthImages);
  }
});

// Earth Image Proxy - Fix CORS issues
app.get('/api/earth-image-proxy', async (req, res) => {
  try {
    const { date, image, type = 'full' } = req.query;
    
    if (!date || !image) {
      return res.status(400).json({ error: 'Date and image parameters required' });
    }

    // Format date for NASA URL (YYYY/MM/DD)
    const dateParts = date.split('-');
    const formattedDate = `${dateParts[0]}/${dateParts[1]}/${dateParts[2]}`;
    
    let imageUrl;
    if (type === 'thumb') {
      imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${formattedDate}/thumbs/${image}.jpg`;
    } else {
      imageUrl = `https://epic.gsfc.nasa.gov/archive/natural/${formattedDate}/png/${image}.png`;
    }

    console.log('Proxying Earth image:', imageUrl);
    
    const response = await axios.get(imageUrl, {
      responseType: 'stream',
      timeout: 15000,
      headers: {
        'User-Agent': 'CosmicExplorer/1.0'
      }
    });

    // Set proper headers
    res.set('Content-Type', response.headers['content-type'] || 'image/jpeg');
    res.set('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
    res.set('Access-Control-Allow-Origin', '*');
    
    response.data.pipe(res);
    
  } catch (error) {
    console.warn('Earth image proxy failed, serving fallback:', error.message);
    
    // Serve a fallback Earth image
    const fallbackImages = [
      'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
      'https://images.unsplash.com/photo-1502134249126-9f3755a50d78?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
    ];
    
    const fallbackUrl = fallbackImages[Math.floor(Math.random() * fallbackImages.length)];
    
    try {
      const fallbackResponse = await axios.get(fallbackUrl, {
        responseType: 'stream',
        timeout: 10000
      });
      
      res.set('Content-Type', 'image/jpeg');
      res.set('Cache-Control', 'public, max-age=3600');
      res.set('Access-Control-Allow-Origin', '*');
      
      fallbackResponse.data.pipe(res);
    } catch (fallbackError) {
      // Ultimate fallback - SVG placeholder
      res.set('Content-Type', 'image/svg+xml');
      res.send(`
        <svg width="800" height="600" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="earthGradient">
              <stop offset="0%" stop-color="#1e3c72"/>
              <stop offset="100%" stop-color="#2a5298"/>
            </radialGradient>
            <radialGradient id="cloudGradient">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="100%" stop-color="#f0f0f0"/>
            </radialGradient>
          </defs>
          <circle cx="400" cy="300" r="250" fill="url(#earthGradient)"/>
          <ellipse cx="300" cy="250" rx="60" ry="30" fill="url(#cloudGradient)" opacity="0.8"/>
          <ellipse cx="500" cy="200" rx="40" ry="20" fill="url(#cloudGradient)" opacity="0.8"/>
          <ellipse cx="350" cy="350" rx="50" ry="25" fill="url(#cloudGradient)" opacity="0.7"/>
          <text x="400" y="580" text-anchor="middle" fill="#4cc9f0" font-family="Arial" font-size="16">
            Earth View • NASA EPIC Data Temporarily Unavailable
          </text>
        </svg>
      `);
    }
  }
});

// =====================
// DEEP SPACE ENDPOINTS
// =====================

// The archive reports sy_dist in parsecs; the client displays light years.
const PARSECS_TO_LIGHT_YEARS = 3.26156;

// Normalise an archive row to the shape the client expects. st_dist is in
// light years so that live and fallback data render identically.
const normaliseExoplanet = (row) => ({
  pl_name: row.pl_name,
  pl_discmethod: row.discoverymethod,
  pl_orbper: row.pl_orbper,
  pl_rade: row.pl_rade,
  pl_bmasse: row.pl_bmasse,
  pl_eqt: row.pl_eqt,
  st_dist: row.sy_dist == null ? null : row.sy_dist * PARSECS_TO_LIGHT_YEARS
});

const EXOPLANET_COLUMNS = 'pl_name,discoverymethod,pl_orbper,pl_rade,pl_bmasse,pl_eqt,sy_dist';

app.get('/api/exoplanets', async (req, res) => {
  try {
    console.log('Fetching exoplanet data...');

    // The column is discoverymethod, not pl_discmethod: the latter belonged to
    // the retired `exoplanets` table and makes the query fail with ORA-00904.
    const response = await axios.get(
      `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+top+500+${EXOPLANET_COLUMNS}+from+pscomppars+where+pl_rade+is+not+null+and+sy_dist+is+not+null+order+by+sy_dist&format=json`,
      { timeout: 15000 }
    );

    console.log(`Exoplanet data fetched: ${response.data.length} planets`);
    res.json(response.data.map(normaliseExoplanet));

  } catch (error) {
    console.warn('Primary exoplanet query failed, trying alternative...', error.message);

    try {
      // Alternative query with different table
      const alternativeResponse = await axios.get(
        `https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+top+500+${EXOPLANET_COLUMNS}+from+ps+where+default_flag=1+and+pl_rade+is+not+null+and+sy_dist+is+not+null+order+by+sy_dist&format=json`,
        { timeout: 15000 }
      );

      console.log(`Alternative exoplanet data fetched: ${alternativeResponse.data.length} planets`);
      res.json(alternativeResponse.data.map(normaliseExoplanet));

    } catch (secondError) {
      console.warn('Both exoplanet queries failed, using fallback:', secondError.message);
    
    // Enhanced fallback exoplanet data
    const fallbackExoplanets = [
      {
        pl_name: "Kepler-186f",
        pl_discmethod: "Transit",
        pl_orbper: 129.9,
        pl_rade: 1.17,
        pl_bmasse: 1.44,
        pl_eqt: 188,
        st_dist: 492,
        description: "First Earth-sized planet in habitable zone discovered"
      },
      {
        pl_name: "TRAPPIST-1e",
        pl_discmethod: "Transit",
        pl_orbper: 6.10,
        pl_rade: 0.92,
        pl_bmasse: 0.62,
        pl_eqt: 251,
        st_dist: 39.6,
        description: "Rocky planet in habitable zone of ultra-cool dwarf star"
      },
      {
        pl_name: "HD 209458 b",
        pl_discmethod: "Transit",
        pl_orbper: 3.52,
        pl_rade: 1.38,
        pl_bmasse: 0.73,
        pl_eqt: 1139,
        st_dist: 159,
        description: "First exoplanet discovered by transit method"
      },
      {
        pl_name: "Proxima Centauri b",
        pl_discmethod: "Radial Velocity",
        pl_orbper: 11.19,
        pl_rade: 1.07,
        pl_bmasse: 1.17,
        pl_eqt: 234,
        st_dist: 4.24,
        description: "Closest known exoplanet to Earth"
      },
      {
        pl_name: "WASP-76b",
        pl_discmethod: "Transit",
        pl_orbper: 1.81,
        pl_rade: 1.83,
        pl_bmasse: 0.92,
        pl_eqt: 2160,
        st_dist: 640,
        description: "Ultra-hot Jupiter with iron rain"
      },
      {
        pl_name: "GJ 1214b",
        pl_discmethod: "Transit",
        pl_orbper: 1.58,
        pl_rade: 2.74,
        pl_bmasse: 6.55,
        pl_eqt: 547,
        st_dist: 47.8,
        description: "Super-Earth with possible water world characteristics"
      },
      {
        pl_name: "55 Cancri e",
        pl_discmethod: "Radial Velocity",
        pl_orbper: 0.74,
        pl_rade: 1.88,
        pl_bmasse: 7.99,
        pl_eqt: 1958,
        st_dist: 40.2,
        description: "Super-Earth with possible lava oceans"
      },
      {
        pl_name: "K2-18b",
        pl_discmethod: "Transit",
        pl_orbper: 32.94,
        pl_rade: 2.37,
        pl_bmasse: 8.63,
        pl_eqt: 265,
        st_dist: 124,
        description: "Hycean world with water vapor in atmosphere"
      },
      {
        pl_name: "TOI-700 d",
        pl_discmethod: "Transit",
        pl_orbper: 37.42,
        pl_rade: 1.07,
        pl_bmasse: 1.72,
        pl_eqt: 268,
        st_dist: 101.4,
        description: "Earth-sized planet in habitable zone"
      },
      {
        pl_name: "LHS 1140 b",
        pl_discmethod: "Transit",
        pl_orbper: 24.74,
        pl_rade: 1.43,
        pl_bmasse: 6.38,
        pl_eqt: 230,
        st_dist: 48.9,
        description: "Super-Earth in habitable zone of red dwarf"
      },
      {
        pl_name: "HD 189733 b",
        pl_discmethod: "Transit",
        pl_orbper: 2.22,
        pl_rade: 1.14,
        pl_bmasse: 1.13,
        pl_eqt: 1117,
        st_dist: 64.5,
        description: "Blue gas giant with glass rain"
      },
      {
        pl_name: "GJ 504 b",
        pl_discmethod: "Imaging",
        pl_orbper: 4300,
        pl_rade: 1.20,
        pl_bmasse: 4.00,
        pl_eqt: 510,
        st_dist: 57.3,
        description: "Pink gas giant directly imaged"
      }
    ];
    
    res.json(fallbackExoplanets);
  }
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
// Deep space categories with better search terms and error handling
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
    console.log(`Fetching deep space data for: ${category} (search: ${searchTerm})`);
    
    const response = await axios.get(
      `https://images-api.nasa.gov/search?q=${searchTerm}&media_type=image`,
      { timeout: 15000 }
    );
    
    console.log(`Deep space data fetched for ${category}: ${response.data.collection?.items?.length || 0} items`);
    res.json(response.data);
    
  } catch (error) {
    console.error(`Deep space fetch failed for ${req.params.category}:`, error.message);
    
    // Enhanced fallback data
    const fallbackData = {
      collection: {
        items: [
          {
            data: [{
              title: `${req.params.category} - Fallback Image`,
              description: `Stunning ${req.params.category} image from NASA archives. Service temporarily unavailable.`,
              nasa_id: `fallback_${req.params.category}_1`
            }],
            links: [{
              href: "https://images.unsplash.com/photo-1465101162946-4377e57745c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
              rel: "preview",
              render: "image"
            }]
          },
          {
            data: [{
              title: `Amazing ${req.params.category}`,
              description: `Beautiful cosmic ${req.params.category} captured by space telescopes.`,
              nasa_id: `fallback_${req.params.category}_2`
            }],
            links: [{
              href: "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80",
              rel: "preview",
              render: "image"
            }]
          }
        ]
      }
    };
    
    res.json(fallbackData);
  }
});

// =====================
// MISSION DATA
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


// Debug endpoint to test NASA API connections
app.get('/api/debug-nasa', async (req, res) => {
  const results = {};
  
  try {
    // Test APOD
    const apodResponse = await axios.get(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`);
    results.apod = { status: 'OK', data: apodResponse.data.title };
  } catch (error) {
    results.apod = { status: 'FAILED', error: error.message };
  }
  
  try {
    // Test EPIC (Earth)
    const epicResponse = await axios.get(`https://api.nasa.gov/EPIC/api/natural?api_key=${NASA_API_KEY}`);
    results.earth = { status: 'OK', data: `Found ${epicResponse.data.length} images` };
  } catch (error) {
    results.earth = { status: 'FAILED', error: error.message };
  }
  
  try {
    // Test NEO
    const today = new Date().toISOString().split('T')[0];
    const neoResponse = await axios.get(`https://api.nasa.gov/neo/rest/v1/feed?start_date=${today}&api_key=${NASA_API_KEY}`);
    results.neo = { status: 'OK', data: `Tracking ${neoResponse.data.element_count} objects` };
  } catch (error) {
    results.neo = { status: 'FAILED', error: error.message };
  }
  
  try {
    // Test DONKI (Space Weather)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    const formattedDate = startDate.toISOString().split('T')[0];
    const donkiResponse = await axios.get(`https://api.nasa.gov/DONKI/FLR?startDate=${formattedDate}&api_key=${NASA_API_KEY}`);
    results.spaceWeather = { status: 'OK', data: `Found ${donkiResponse.data.length} events` };
  } catch (error) {
    results.spaceWeather = { status: 'FAILED', error: error.message };
  }
  
  res.json({
    nasaApiKey: NASA_API_KEY === 'DEMO_KEY' ? 'DEMO_KEY' : 'PERSONAL_KEY',
    timestamp: new Date(),
    results
  });
});


app.listen(PORT, () => {
  console.log(`COSMIC EXPLORER BACKEND RUNNING on port ${PORT}`);
  console.log(`ENDPOINTS AVAILABLE:`);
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