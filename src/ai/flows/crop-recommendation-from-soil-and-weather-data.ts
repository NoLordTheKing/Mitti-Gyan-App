'use server';
/**
 * @fileOverview A crop recommendation AI agent that suggests crops based on soil and weather data.
 *
 * - getCropRecommendation - A function that takes soil and weather data and returns crop recommendations.
 * - CropRecommendationInput - The input type for the getCropRecommendation function.
 * - CropRecommendationOutput - The return type for the getCropRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getCurrentWeather } from '@/services/weather-service';

const CropRecommendationInputSchema = z.object({
  location: z.string().describe('The location of the farm.'),
  soilData: z
    .string()
    .describe(
      'The data of the soil. Include pH, nitrogen, phosphorus, potassium, and other relevant nutrients.'
    ),
  cropHistory: z.string().describe('The crop history of the farm.'),
});
export type CropRecommendationInput = z.infer<typeof CropRecommendationInputSchema>;

const CropRecommendationOutputSchema = z.object({
  recommendedCrops: z
    .string()
    .describe('The recommended crops based on the provided data.'),
  reasoning: z.string().describe('Why this recommendation? Explain the reasoning behind the crop recommendations in detail.'),
});
export type CropRecommendationOutput = z.infer<typeof CropRecommendationOutputSchema>;

export async function getCropRecommendation(input: CropRecommendationInput): Promise<CropRecommendationOutput> {
  return cropRecommendationFlow(input);
}

const prompt = ai.definePrompt({
  name: 'cropRecommendationPrompt',
  input: {schema: CropRecommendationInputSchema},
  output: {schema: CropRecommendationOutputSchema},
  tools: [getCurrentWeather],
  prompt: `You are an expert agricultural advisor.

You will receive soil data, location, and crop history and use this information to recommend the best crops to plant. You MUST use the getCurrentWeather tool to get the current weather conditions for the provided location.

Soil Data: {{{soilData}}}
Location: {{{location}}}
Crop History: {{{cropHistory}}}

Consider all these factors, including the weather, to provide specific crop recommendations.
Most importantly, answer "Why this recommendation?". Explain your reasoning in a clear, step-by-step manner. Format your response with the recommended crops, followed by your detailed reasoning.
`,
});

const cropRecommendationFlow = ai.defineFlow(
  {
    name: 'cropRecommendationFlow',
    inputSchema: CropRecommendationInputSchema,
    outputSchema: CropRecommendationOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
