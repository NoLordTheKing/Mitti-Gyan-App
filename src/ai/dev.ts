'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/crop-recommendation-from-soil-and-weather-data.ts';
import '@/ai/flows/fertilizer-guidance-from-soil-data.ts';
import '@/ai/flows/pest-disease-detection-from-image.ts';
import '@/ai/flows/yield-prediction-flow.ts';
import '@/ai/flows/market-price-prediction-flow.ts';
import '@/ai/flows/market-price-retrieval-flow.ts';
import '@/ai/flows/scheme-retrieval-flow.ts';
import '@/services/weather-service.ts';
