
'use server';

/**
 * @fileOverview Suggests a healthcare provider based on user symptoms.
 * 
 * - suggestProvider - A function that suggests a provider.
 */

import { ai } from '@/ai/genkit';
import { SuggestProviderInputSchema, SuggestProviderOutputSchema } from '@/lib/types';
import type { SuggestProviderInput, SuggestProviderOutput } from '@/lib/types';

export async function suggestProvider(input: SuggestProviderInput): Promise<SuggestProviderOutput> {
  return suggestProviderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestProviderPrompt',
  input: { schema: SuggestProviderInputSchema },
  output: { schema: SuggestProviderOutputSchema },
  prompt: `
    You are an AI medical assistant. A user is describing a symptom or concern. 
    Based on the following input, suggest the single most relevant type of healthcare professional they should consider seeing.
    
    User input: "{{symptom}}"

    Provide only the name of the specialty (e.g., "Cardiologist", "Dermatologist", "General Practitioner"). Do not add any extra explanation. If the symptom is vague, suggest "General Practitioner".
  `,
});

const suggestProviderFlow = ai.defineFlow(
  {
    name: 'suggestProviderFlow',
    inputSchema: SuggestProviderInputSchema,
    outputSchema: SuggestProviderOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

    