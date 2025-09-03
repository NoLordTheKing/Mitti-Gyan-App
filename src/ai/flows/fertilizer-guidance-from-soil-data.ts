'use server';
/**
 * @fileOverview Provides fertilizer guidance based on soil data.
 *
 * - getFertilizerGuidance - A function that provides fertilizer guidance based on soil data.
 * - FertilizerGuidanceInput - The input type for the getFertilizerGuidance function.
 * - FertilizerGuidanceOutput - The return type for the getFertilizerGuidance function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FertilizerGuidanceInputSchema = z.object({
  soilData: z
    .string()
    .describe(
      'The soil data including pH, nitrogen, phosphorus, potassium, and organic matter content.'
    ),
  cropType: z.string().describe('The type of crop to be grown.'),
  location: z.string().describe('The location where the crop is grown.'),
});
export type FertilizerGuidanceInput = z.infer<typeof FertilizerGuidanceInputSchema>;

const FertilizerGuidanceOutputSchema = z.object({
  fertilizerRecommendation: z
    .string()
    .describe('The recommended type and amount of fertilizer to use.'),
  applicationInstructions: z
    .string()
    .describe('Instructions on how to apply the fertilizer.'),
  expectedBenefits: z
    .string()
    .describe('The expected benefits of using the recommended fertilizer.'),
});
export type FertilizerGuidanceOutput = z.infer<typeof FertilizerGuidanceOutputSchema>;

export async function getFertilizerGuidance(
  input: FertilizerGuidanceInput
): Promise<FertilizerGuidanceOutput> {
  return fertilizerGuidanceFlow(input);
}

const fertilizerGuidancePrompt = ai.definePrompt({
  name: 'fertilizerGuidancePrompt',
  input: {schema: FertilizerGuidanceInputSchema},
  output: {schema: FertilizerGuidanceOutputSchema},
  prompt: `You are an expert agricultural advisor. Based on the soil data, crop type, and location provided, recommend the best fertilizer to use, how to apply it, and the expected benefits.

Soil Data: {{{soilData}}}
Crop Type: {{{cropType}}}
Location: {{{location}}}

Provide a fertilizer recommendation, application instructions, and expected benefits.`,
});

const fertilizerGuidanceFlow = ai.defineFlow(
  {
    name: 'fertilizerGuidanceFlow',
    inputSchema: FertilizerGuidanceInputSchema,
    outputSchema: FertilizerGuidanceOutputSchema,
  },
  async input => {
    const {output} = await fertilizerGuidancePrompt(input);
    return output!;
  }
);
