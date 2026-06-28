
'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

interface LocationData {
  latitude: number;
  longitude: number;
  country?: string;
  error?: string;
}

const LocationContext = createContext<{ location: LocationData | null, requestLocation: () => void }>({
  location: null,
  requestLocation: () => {},
});

export const LocationProvider = ({ children }: { children: React.ReactNode }) => {
  const [location, setLocation] = useState<LocationData | null>(null);

  const fetchCountry = async (lat: number, lon: number) => {
    try {
      // Using a free, public reverse geocoding service
      // We add a simple check for response.ok and handle network errors silently to avoid noisy dev overlays
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
        headers: {
          'Accept': 'application/json',
        }
      });
      
      if (!response.ok) {
        return undefined;
      }

      const data = await response.json();
      if (data && data.address && data.address.country) {
        return data.address.country;
      }
      return undefined;
    } catch (error) {
      // Silent fail for geocoding to prevent app-breaking errors if the external service is down
      return undefined;
    }
  };

  const requestLocation = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          const country = await fetchCountry(latitude, longitude);
          setLocation({ latitude, longitude, country });
        },
        (error) => {
          setLocation({ 
            latitude: 0, 
            longitude: 0, 
            error: "Location access denied. Some features may be limited." 
          });
          console.warn("Geolocation error:", error.message);
        }
      );
    } else {
      setLocation({ 
        latitude: 0, 
        longitude: 0, 
        error: "Geolocation is not supported by this browser." 
      });
    }
  };
  
  useEffect(() => {
    requestLocation();
  }, []);

  return (
    <LocationContext.Provider value={{ location, requestLocation }}>
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
