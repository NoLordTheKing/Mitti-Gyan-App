'use server';
/**
 * @fileOverview Retrieves current market prices for crops.
 *
 * - getMarketPrices - A function that retrieves market prices for a given location.
 * - MarketPriceRetrievalInput - The input type for the getMarketPrices function.
 * - MarketPriceRetrievalOutput - The return type for the getMarketPrices function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


// This is the exported function that the UI will call.
export async function getMarketPrices(
  input: { location: string }
): Promise<{ prices: { crop: string; market: string; price: string; trend: 'up' | 'down' | 'stable' }[] }> {
    const MarketPriceSchema = z.object({
        crop: z.string().describe('The crop name.'),
        market: z.string().describe('The market where the price was observed.'),
        price: z.string().describe('The current price, including currency and unit (e.g., "₹2,500/q").'),
        trend: z.enum(['up', 'down', 'stable']).describe('The recent price trend.'),
    });

    const MarketPriceRetrievalInputSchema = z.object({
        location: z.string().describe('The location for which to retrieve market prices (e.g., "Nashik, India" or "28.61, 77.20").'),
    });

    const MarketPriceRetrievalOutputSchema = z.object({
        prices: z.array(MarketPriceSchema).describe('A list of current market prices for various crops.'),
    });

    const marketPriceTool = ai.defineTool(
        {
            name: 'getMarketPrices',
            description: 'Get current market prices for major crops in a given location.',
            inputSchema: MarketPriceRetrievalInputSchema,
            outputSchema: MarketPriceRetrievalOutputSchema
        },
        async ({location}) => {
            // In a real app, you would fetch this data from an API like Agmarknet.
            // For this example, we'll return some static data based on location.
            console.log(`Fetching market prices for ${location}`);
            
            // Simple check to see if the location is likely coordinates
            if (location.match(/^-?\d+\.\d+,\s*-?\d+\.\d+$/)) {
                return {
                     prices: [
                        { crop: "Soybean", market: "Local Mandi (GPS)", price: "₹4,500/q", trend: "up" },
                        { crop: "Corn", market: "District Market (GPS)", price: "₹2,100/q", trend: "stable" },
                    ]
                }
            }
            
            if (location.toLowerCase().includes('punjab')) {
                return {
                    prices: [
                        { crop: "Wheat", market: "Ludhiana Mandi", price: "₹2,250/q", trend: "up" },
                        { crop: "Rice (Basmati)", market: "Amritsar Market", price: "₹8,100/q", trend: "stable" },
                        { crop: "Cotton", market: "Bathinda Bazaar", price: "₹6,500/q", trend: "down" },
                        { crop: "Maize", market: "Jalandhar Chowk", price: "₹1,900/q", trend: "stable" },
                    ]
                };
            }
            // Default data for other locations
            return {
                prices: [
                    { crop: "Tomato", market: "Mandi, District A", price: "₹2,500/q", trend: "up" },
                    { crop: "Onion", market: "Mandi, District A", price: "₹1,800/q", trend: "down" },
                    { crop: "Potato", market: "Chowk, District C", price: "₹1,500/q", trend: "up" },
                ]
            };
        }
    );

    const marketPriceRetrievalFlow = ai.defineFlow(
      {
        name: 'marketPriceRetrievalFlow',
        inputSchema: MarketPriceRetrievalInputSchema,
        outputSchema: MarketPriceRetrievalOutputSchema,
      },
      async (input) => {
        // The flow directly calls the tool to get the data.
        const prices = await marketPriceTool(input);
        return prices;
      }
    );

    return marketPriceRetrievalFlow(input);
}
