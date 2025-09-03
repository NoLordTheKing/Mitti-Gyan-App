'use server';
/**
 * @fileOverview Predicts crop yield based on historical and real-time data.
 *
 * - predictYield - A function that predicts crop yield.
 * - YieldPredictionInput - The input type for the predictYield function.
 * - YieldPredictionOutput - The return type for the predictYield function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const YieldPredictionInputSchema = z.object({
  cropType: z.string().describe('The type of crop.'),
  location: z.string().describe('The location of the farm.'),
  historicalData: z.string().describe('Historical yield data for the location and crop.'),
  realTimeData: z.string().describe('Real-time data such as weather, soil moisture, etc.'),
});
export type YieldPredictionInput = z.infer<typeof YieldPredictionInputSchema>;

const YieldPredictionOutputSchema = z.object({
  predictedYield: z.string().describe('The predicted yield for the crop in quintals per acre.'),
  confidence: z.number().describe('The confidence level of the prediction (0-1).'),
  reasoning: z.string().describe('The reasoning behind the prediction.'),
  expectedYieldImprovement: z.number().describe('The expected yield improvement as a percentage (e.g., 15 for 15%).'),
});
export type YieldPredictionOutput = z.infer<typeof YieldPredictionOutputSchema>;

export async function predictYield(input: YieldPredictionInput): Promise<YieldPredictionOutput> {
  return yieldPredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'yieldPredictionPrompt',
  input: {schema: YieldPredictionInputSchema},
  output: {schema: YieldPredictionOutputSchema},
  prompt: `You are an expert agricultural AI. Predict the crop yield based on the provided historical and real-time data.

Crop: {{{cropType}}}
Location: {{{location}}}
Historical Data: {{{historicalData}}}
Real-time Data: {{{realTimeData}}}

Provide the predicted yield, a confidence score (0-1), the reasoning for your prediction, and an estimated percentage for the expected yield improvement based on your advice.`,
});

const yieldPredictionFlow = ai.defineFlow(
  {
    name: 'yieldPredictionFlow',
    inputSchema: YieldPredictionInputSchema,
    outputSchema: YieldPredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
