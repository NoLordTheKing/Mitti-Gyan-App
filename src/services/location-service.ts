'use server';
import { ai } from '@/ai/genkit';
import { z } from 'zod';
import fetch from 'node-fetch';

/**
 * A tool that converts latitude/longitude coordinates into a human-readable location name
 * (e.g., city, state) using a reverse geocoding API.
 */
export const getLocationName = ai.defineTool(
  {
    name: 'getLocationName',
    description: 'Get the location name (city, state, country) from a latitude,longitude coordinate pair.',
    inputSchema: z.object({
      coordinates: z.string().describe('A string containing the latitude and longitude, separated by a comma. (e.g., "28.6139, 77.2090")'),
    }),
    outputSchema: z.string().describe('The location name, typically "City, State, Country".'),
  },
  async ({ coordinates }) => {
    console.log(`Resolving coordinates: ${coordinates}`);
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
      console.warn('Google Maps API key is not configured. Returning default location.');
      // Return a default location if the API key is not set.
      // This allows the app to function for demo purposes.
      return 'Punjab, India';
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${coordinates}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Geocoding API failed with status: ${response.status}`);
      }
      const data: any = await response.json();

      if (data.status !== 'OK' || !data.results || data.results.length === 0) {
        console.error('Geocoding API returned an error:', data.status, data.error_message);
        return coordinates; // Return original coordinates as a fallback
      }

      // Find the first result that gives us a city (locality) and state (administrative_area_level_1)
      const result = data.results[0];
      const addressComponents = result.address_components;

      let city = '';
      let state = '';
      let country = '';

      for (const component of addressComponents) {
        if (component.types.includes('locality')) {
          city = component.long_name;
        }
        if (component.types.includes('administrative_area_level_1')) {
          state = component.long_name;
        }
        if (component.types.includes('country')) {
            country = component.long_name;
        }
      }
      
      const locationName = [city, state, country].filter(Boolean).join(', ');
      return locationName || coordinates; // Fallback to coordinates if no name parts found

    } catch (error) {
      console.error('Failed to fetch from Geocoding API:', error);
      return coordinates; // Return original coordinates on error
    }
  }
);
