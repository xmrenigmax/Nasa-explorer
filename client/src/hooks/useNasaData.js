import { useState, useEffect } from 'react';
import { nasaAPI } from '../utils/nasaApi';

export const useNasaData = (endpoint, params = null) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    let timeoutId;

    const fetchData = async () => {
      try {
        if (isMounted) {
          setLoading(true);
          setError(null);
        }
        
        let response;
        switch (endpoint) {
          case 'health':
            response = await nasaAPI.getHealth();
            break;
          case 'planets':
            response = await nasaAPI.getPlanets();
            break;
          case 'planet':
            response = await nasaAPI.getPlanet(params?.name);
            break;
          case 'apod':
            response = await nasaAPI.getAPOD();
            break;
          case 'neo':
            response = await nasaAPI.getNEO();
            break;
          case 'exoplanets':
            response = await nasaAPI.getExoplanets();
            break;
          case 'missions':
            response = await nasaAPI.getMissions();
            break;
          default:
            throw new Error(`Unknown endpoint: ${endpoint}`);
        }
        
        if (isMounted) {
          setData(response.data);
          setLoading(false);
          clearTimeout(timeoutId); // ← CLEAR TIMEOUT ON SUCCESS
        }
      } catch (err) {
        if (isMounted) {
          console.error(`Error fetching ${endpoint}:`, err);
          
          if (err.code === 'ECONNABORTED') {
            setError('Request timed out. The backend might be sleeping. Please try again in a moment.');
          } else if (err.name === 'AbortError') {
            console.log('Request was cancelled');
          } else {
            setError(`Failed to load: ${err.message}`);
          }
          setLoading(false);
          clearTimeout(timeoutId); // ← CLEAR TIMEOUT ON ERROR TOO
        }
      }
    };

    // Set timeout
    timeoutId = setTimeout(() => {
      if (isMounted && loading) {
        console.log('Timeout triggered for:', endpoint);
        setError('Request taking too long. The backend might be unavailable.');
        setLoading(false);
      }
    }, 20000);

    fetchData();

    return () => {
      isMounted = false;
      clearTimeout(timeoutId); // ← CLEAR ON COMPONENT UNMOUNT
    };
  }, [endpoint, params]);

  return { data, loading, error };
};