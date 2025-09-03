'use server';
import { ai } from '@/ai/genkit';
import { z } from 'zod';

export const getCurrentWeather = ai.defineTool(
  {
    name: 'getCurrentWeather',
    description: 'Get the current weather in a given location',
    inputSchema: z.object({
      location: z.string().describe('The city and state (e.g. San Francisco, CA) or latitude,longitude coordinates (e.g. "28.61, 77.20")'),
    }),
    outputSchema: z.object({
      temperature: z.string(),
      wind: z.string(),
      description: z.string(),
    }),
  },
  async ({ location }) => {
    // In a real app, you would fetch this data from a weather API.
    // For this example, we'll return some static data.
    console.log(`Fetching weather for ${location}`);

    // Simple check to see if the location is likely coordinates
    if (location.match(/^-?\d+\.\d+,\s*-?\d+\.\d+$/)) {
        return {
            temperature: '28°C',
            wind: '12 km/h',
            description: 'Sunny with some clouds. (GPS Location)',
        };
    }

    if (location.toLowerCase().includes('mumbai')) {
      return {
        temperature: '32°C',
        wind: '15 km/h',
        description: 'Partly cloudy with a chance of afternoon showers.',
      };
    } else if (location.toLowerCase().includes('punjab')) {
        return {
            temperature: '38°C',
            wind: '10 km/h',
            description: 'Hot and sunny.',
        };
    } else {
      return {
        temperature: '25°C',
        wind: '5 km/h',
        description: 'Clear and pleasant.',
      };
    }
  }
);
