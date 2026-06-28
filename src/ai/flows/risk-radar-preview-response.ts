'use server';
/**
 * @fileOverview An AI agent that provides an example risk assessment based on dummy data.
 *
 * - getRiskAssessmentPreview - A function that returns a risk assessment preview.
 * - RiskAssessmentPreviewInput - The input type for the getRiskAssessmentPreview function.
 * - RiskAssessmentPreviewOutput - The return type for the getRiskAssessmentPreview function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RiskAssessmentPreviewInputSchema = z.object({
  dummyData: z
    .string()
    .optional()
    .describe('Dummy health data to base the risk assessment on.'),
});
export type RiskAssessmentPreviewInput = z.infer<typeof RiskAssessmentPreviewInputSchema>;

const RiskAssessmentPreviewOutputSchema = z.object({
  riskAssessment: z
    .string()
    .describe('A brief, engaging example of a risk assessment based on sample data to show the tool\'s value.'),
});
export type RiskAssessmentPreviewOutput = z.infer<typeof RiskAssessmentPreviewOutputSchema>;

export async function getRiskAssessmentPreview(
  input: RiskAssessmentPreviewInput
): Promise<RiskAssessmentPreviewOutput> {
  return riskRadarPreviewFlow(input);
}

const prompt = ai.definePrompt({
  name: 'riskRadarPreviewPrompt',
  input: {schema: RiskAssessmentPreviewInputSchema},
  output: {schema: RiskAssessmentPreviewOutputSchema},
  prompt: `You are an AI assistant providing a preview of a risk assessment tool.

Provide a brief, example risk assessment. It should be generic but compelling, highlighting potential insights a user could gain if they used the full tool with their own data.
Example: "Based on sample data, we've identified a moderate risk of developing cardiovascular issues due to lifestyle factors. A full report would provide personalized recommendations, such as dietary adjustments and exercise plans."`,
});

const riskRadarPreviewFlow = ai.defineFlow(
  {
    name: 'riskRadarPreviewFlow',
    inputSchema: RiskAssessmentPreviewInputSchema,
    outputSchema: RiskAssessmentPreviewOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
