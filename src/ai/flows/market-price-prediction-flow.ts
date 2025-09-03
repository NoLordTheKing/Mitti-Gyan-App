'use server';
/**
 * @fileOverview Predicts market prices for crops using time series forecasting.
 *
 * - predictMarketPrice - A function that predicts the market price of a crop.
 * - MarketPricePredictionInput - The input type for the predictMarketPrice function.
 * - MarketPricePredictionOutput - The return type for the predictMarketPrice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MarketPricePredictionInputSchema = z.object({
  crop: z.string().describe('The crop for which to predict the price.'),
  market: z.string().describe('The market where the price should be predicted.'),
  timeframe: z.string().describe('The future timeframe for the prediction (e.g., "next month", "next 3 months").'),
  historicalPriceData: z.string().describe('Historical price data for the crop in the specified market.'),
});
export type MarketPricePredictionInput = z.infer<typeof MarketPricePredictionInputSchema>;

const MarketPricePredictionOutputSchema = z.object({
  predictedPrice: z.string().describe('The predicted price range per quintal.'),
  trend: z.enum(['up', 'down', 'stable']).describe('The predicted price trend.'),
  analysis: z.string().describe('A brief analysis explaining the price prediction.'),
});
export type MarketPricePredictionOutput = z.infer<typeof MarketPricePredictionOutputSchema>;

export async function predictMarketPrice(
  input: MarketPricePredictionInput
): Promise<MarketPricePredictionOutput> {
  return marketPricePredictionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'marketPricePredictionPrompt',
  input: {schema: MarketPricePredictionInputSchema},
  output: {schema: MarketPricePredictionOutputSchema},
  prompt: `You are an expert agricultural market analyst. Predict the market price of a crop using time series forecasting principles.

Crop: {{{crop}}}
Market: {{{market}}}
Prediction Timeframe: {{{timeframe}}}
Historical Price Data: {{{historicalPriceData}}}

Based on the historical data, predict the future price range, the trend (up, down, or stable), and provide a brief analysis.`,
});

const marketPricePredictionFlow = ai.defineFlow(
  {
    name: 'marketPricePredictionFlow',
    inputSchema: MarketPricePredictionInputSchema,
    outputSchema: MarketPricePredictionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
