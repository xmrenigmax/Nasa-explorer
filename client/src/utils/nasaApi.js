import axios from 'axios';

const API_BASE_URL = 'https://nasa-explorer-backend-gamma.vercel.app/api';

const nasaApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // Reduced to 10 seconds globally
});

// Add retry logic for important endpoints
nasaApi.interceptors.response.use(
  (response) => {
    console.log(`✅ API response from: ${response.config.url}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // Retry only for timeouts on critical endpoints
    if (error.code === 'ECONNABORTED' && 
        !originalRequest._retry && 
        originalRequest.url.includes('/apod')) {
      
      originalRequest._retry = true;
      console.log('🔄 Retrying APOD request...');
      
      // Wait a bit then retry
      await new Promise(resolve => setTimeout(resolve, 2000));
      return nasaApi(originalRequest);
    }
    
    console.error('API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      code: error.code
    });
    
    return Promise.reject(error);
  }
);

// Make sure this export is CORRECT - using named export
export const nasaAPI = {
  getHealth: () => nasaApi.get('/health'),
  getAPOD: () => nasaApi.get('/apod'),
  getPlanets: () => nasaApi.get('/planets'),
  getPlanet: (name) => nasaApi.get(`/planet/${name}`),
  getNEO: () => nasaApi.get('/neo'),
  getSpaceWeather: () => nasaApi.get('/space-weather'),
  getEarth: () => nasaApi.get('/earth'),
  getExoplanets: () => nasaApi.get('/exoplanets'),
  searchNASA: (query) => nasaApi.get(`/search?q=${encodeURIComponent(query)}`),
  getDeepSpace: (category) => nasaApi.get(`/deep-space/${category}`),
  getMissions: () => nasaApi.get('/missions'),
};

// Also export the axios instance if needed elsewhere
export default nasaApi;