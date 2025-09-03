import { config } from 'dotenv';
config();

import '@/ai/flows/crop-recommendation-from-soil-and-weather-data.ts';
import '@/ai/flows/fertilizer-guidance-from-soil-data.ts';
import '@/ai/flows/pest-disease-detection-from-image.ts';