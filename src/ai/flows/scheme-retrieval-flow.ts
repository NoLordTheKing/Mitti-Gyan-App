
'use server';
/**
 * @fileOverview Retrieves relevant government schemes based on location.
 *
 * - getSchemesByLocation - A function that retrieves schemes.
 * - Scheme - The type for a single scheme object.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';


const SchemeSchema = z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
    link: z.string().url(),
    scope: z.enum(['All India', 'State']),
    state: z.string().optional(),
});
export type Scheme = z.infer<typeof SchemeSchema>;


const allSchemes: Scheme[] = [
  {
    title: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
    description: "An insurance service for farmers for their yields. It provides financial support to farmers suffering crop loss/damage arising out of unforeseen events.",
    tags: ["Insurance", "All India"],
    link: "https://pmfby.gov.in/",
    scope: "All India",
  },
  {
    title: "Kisan Credit Card (KCC) Scheme",
    description: "Provides farmers with timely access to credit for their cultivation needs as well as for non-farm activities.",
    tags: ["Credit", "Finance", "All India"],
    link: "https://www.india.gov.in/spotlight/kisan-credit-card-scheme",
    scope: "All India",
  },
  {
    title: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
    description: "A central sector scheme with 100% funding from the Government of India that provides income support to all landholding farmer families.",
    tags: ["Income Support", "All India"],
    link: "https://pmkisan.gov.in/",
    scope: "All India",
  },
  {
    title: "Soil Health Card Scheme",
    description: "A scheme to issue soil health cards to farmers every two years to provide a basis to address nutritional deficiencies in soil.",
    tags: ["Soil Health", "Advisory", "All India"],
    link: "https://soilhealth.dac.gov.in/",
    scope: "All India",
  },
  {
    title: "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
    description: "Aims to enhance water access and efficiency with the motto 'Har Khet Ko Pani'. It focuses on creating irrigation infrastructure and promoting water-saving techniques.",
    tags: ["Irrigation", "Water", "All India"],
    link: "https://pmksy.gov.in/",
    scope: "All India"
  },
  {
    title: "National Agriculture Market (eNAM)",
    description: "A pan-India electronic trading portal that networks existing APMC mandis to create a unified national market for agricultural commodities.",
    tags: ["Market", "Trading", "e-Governance", "All India"],
    link: "https://www.enam.gov.in/web/",
    scope: "All India"
  },
   {
    title: "Paramparagat Krishi Vikas Yojana (PKVY)",
    description: "Promotes organic farming through the adoption of organic villages by cluster approach and PGS certification.",
    tags: ["Organic Farming", "Certification", "All India"],
    link: "https://pgsindia-ncof.gov.in/pkvy/index.aspx",
    scope: "All India",
  },
  // State-specific schemes
  {
    title: "Punjab State Seed Scheme",
    description: "Provides subsidized high-quality seeds to farmers in Punjab to boost crop productivity.",
    tags: ["Seeds", "Subsidy", "Punjab"],
    link: "https://agri.punjab.gov.in/",
    scope: "State",
    state: "Punjab",
  },
];


export async function getSchemesByLocation(
  input: { location: string }
): Promise<{ schemes: Scheme[] }> {

    const SchemeRetrievalInputSchema = z.object({
        location: z.string().describe('The location (e.g., "Punjab, India" or "28.61, 77.20"). If coordinates, AI must determine the state.'),
    });

    const SchemeRetrievalOutputSchema = z.object({
        schemes: z.array(SchemeSchema).describe('A list of relevant government schemes for the location.'),
    });

    const getSchemesByLocationTool = ai.defineTool(
        {
            name: 'getSchemesByLocation',
            description: 'Get a list of government schemes for a specific location. Includes All India schemes and state-specific schemes.',
            inputSchema: SchemeRetrievalInputSchema,
            outputSchema: SchemeRetrievalOutputSchema,
        },
        async ({location}) => {
            // In a real app, this might involve a database lookup or a reverse geocoding API call.
            // For this prototype, we'll use simple string matching to simulate state detection.
            console.log(`Fetching schemes for ${location}`);
            
            const nationalSchemes = allSchemes.filter(s => s.scope === 'All India');
            let stateSchemes: Scheme[] = [];

            if (location.toLowerCase().includes('punjab')) {
                stateSchemes = allSchemes.filter(s => s.scope === 'State' && s.state === 'Punjab');
            }
            // Add more state checks here in a real application
            // else if (location.toLowerCase().includes('maharashtra')) { ... }
            
            // If location is coordinates, we need the LLM to tell us the state.
            // For this simulation, we'll just assume Punjab for any coordinate input.
             if (location.match(/^-?\d+\.\d+,\s*-?\d+\.\d+$/)) {
                 stateSchemes = allSchemes.filter(s => s.scope === 'State' && s.state === 'Punjab');
             }

            return {
                schemes: [...stateSchemes, ...nationalSchemes]
            };
        }
    );

    // This prompt's primary role is to act as a router to the tool.
    // In a more complex scenario, it could decide between multiple tools.
    const prompt = ai.definePrompt({
        name: 'schemeRetrievalPrompt',
        input: { schema: SchemeRetrievalInputSchema },
        output: { schema: SchemeRetrievalOutputSchema },
        tools: [getSchemesByLocationTool],
        prompt: `You are a helpful assistant. The user will provide a location.
        You MUST use the getSchemesByLocation tool to find relevant agricultural government schemes.
        Do not make up schemes. Only use the tool.
        
        Location: {{{location}}}
        `,
    });

    const schemeRetrievalFlow = ai.defineFlow(
      {
        name: 'schemeRetrievalFlow',
        inputSchema: SchemeRetrievalInputSchema,
        outputSchema: SchemeRetrievalOutputSchema,
      },
      async (input) => {
        // Here, we call the prompt, which in turn will call our tool.
        const result = await prompt(input);
        return result.output!;
      }
    );

    return schemeRetrievalFlow(input);
}
