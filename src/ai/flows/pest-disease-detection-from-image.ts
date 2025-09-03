'use server';
/**
 * @fileOverview Detects pests or diseases in crops from uploaded images.
 *
 * - detectPestDisease - A function that handles the pest/disease detection process.
 * - DetectPestDiseaseInput - The input type for the detectPestDisease function.
 * - DetectPestDiseaseOutput - The return type for the detectPestDisease function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectPestDiseaseInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a crop, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectPestDiseaseInput = z.infer<typeof DetectPestDiseaseInputSchema>;

const DetectPestDiseaseOutputSchema = z.object({
  detectedIssue: z.string().describe('The detected pest or disease, if any.'),
  confidence: z.number().describe('The confidence level of the detection (0-1).'),
  recommendation: z.string().describe('Recommended actions to take based on the detection.'),
});
export type DetectPestDiseaseOutput = z.infer<typeof DetectPestDiseaseOutputSchema>;

export async function detectPestDisease(input: DetectPestDiseaseInput): Promise<DetectPestDiseaseOutput> {
  return detectPestDiseaseFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectPestDiseasePrompt',
  input: {schema: DetectPestDiseaseInputSchema},
  output: {schema: DetectPestDiseaseOutputSchema},
  prompt: `You are an expert in identifying crop pests and diseases from images.

  Analyze the provided image and identify any potential pests or diseases affecting the crop.
  Provide a confidence level (0-1) for your detection.
  Also, suggest appropriate actions to address the identified issue.

  Image: {{media url=photoDataUri}}
  `,
});

const detectPestDiseaseFlow = ai.defineFlow(
  {
    name: 'detectPestDiseaseFlow',
    inputSchema: DetectPestDiseaseInputSchema,
    outputSchema: DetectPestDiseaseOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
