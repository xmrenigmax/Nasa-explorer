import { useState, useEffect, useRef } from 'react';
import { nasaAPI } from '../utils/nasaApi';

export const useNasaData = (endpoint, params = null) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const effectRun = useRef(false);

  useEffect(() => {
    // Prevent double execution in StrictMode
    if (effectRun.current) return;
    effectRun.current = true;

    let isMounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        let response;
        switch (endpoint) {
          case 'health':
            response = await nasaAPI.getHealth();
            break;
          case 'planets':
            response = await nasaAPI.getPlanets();
            break;
          case 'planet':
            if (!params?.name) {
              throw new Error('Planet name is required');
            }
            response = await nasaAPI.getPlanet(params.name);
            break;
          case 'apod':
            response = await nasaAPI.getAPOD();
            break;
          case 'neo':
            response = await nasaAPI.getNEO();
            break;
          case 'space-weather':
            response = await nasaAPI.getSpaceWeather();
            break;
          case 'earth':
            response = await nasaAPI.getEarth();
            break;
          case 'exoplanets':
            response = await nasaAPI.getExoplanets();
            break;
          case 'nebula': // ADDED - Specific nebula endpoint
            response = await nasaAPI.getDeepSpace('nebula');
            break;
          case 'galaxy': // ADDED - Specific galaxy endpoint  
            response = await nasaAPI.getDeepSpace('galaxy');
            break;
          case 'black-hole': // ADDED - Specific black hole endpoint
            response = await nasaAPI.getDeepSpace('black-hole');
            break;
          case 'missions':
            response = await nasaAPI.getMissions();
            break;
          case 'deep-space':
            if (!params?.category) {
              throw new Error('Category is required for deep-space');
            }
            response = await nasaAPI.getDeepSpace(params.category);
            break;
          default:
            throw new Error(`Unknown endpoint: ${endpoint}`);
        }
        
        if (isMounted) {
          setData(response.data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error(`Error fetching ${endpoint}:`, err);
          setError(err.message || `Failed to load ${endpoint}`);
          setLoading(false);
        }
      }
    };

    // Only fetch if we have valid parameters
    if ((endpoint === 'planet' && !params?.name) || 
        (endpoint === 'deep-space' && !params?.category)) {
      setLoading(false);
      setError(`${endpoint === 'planet' ? 'Planet name' : 'Category'} is required`);
      return;
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [endpoint, params]);

  return { data, loading, error };
};