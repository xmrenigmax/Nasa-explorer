import axios from 'axios';

const API_BASE_URL = 'https://nasa-explorer-backend-gamma.vercel.app/api';
const nasaApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 15 seconds
});

// SIMPLIFIED - No fallback needed, your backend handles it
export const nasaAPI = {
  // Health check
  getHealth: () => nasaApi.get('/health'),
  
  // APOD - Just call your backend, no fallback
  getAPOD: () => nasaApi.get('/apod'),
  
  // Other endpoints
  getPlanets: () => nasaApi.get('/planets'),
  getPlanet: (name) => nasaApi.get(`/planet/${name}`),
  getNEO: () => nasaApi.get('/neo'),
  getSpaceWeather: () => nasaApi.get('/space-weather'),
  getEarth: () => nasaApi.get('/earth'),
  getExoplanets: () => nasaApi.get('/exoplanets'),
  searchNASA: (query) => nasaApi.get(`/search?q=${query}`),
  getDeepSpace: (category) => nasaApi.get(`/deep-space/${category}`),
  getMissions: () => nasaApi.get('/missions'),
};

export default nasaApi;