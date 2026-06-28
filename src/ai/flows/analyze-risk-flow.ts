'use server';

/**
 * @fileOverview Provides AI-powered health risk analysis.
 * 
 * - analyzeRisk - A function that analyzes user-provided health data to assess risks.
 */

import { ai } from '@/ai/genkit';
import { AnalyzeRiskInputSchema, AnalyzeRiskOutputSchema } from '@/lib/types';
import type { AnalyzeRiskInput, AnalyzeRiskOutput } from '@/lib/types';

export async function analyzeRisk(input: AnalyzeRiskInput): Promise<AnalyzeRiskOutput> {
  return analyzeRiskFlow(input);
}

const sampleAnalysisPrompt = `
  You are an AI health assistant performing a sample risk analysis.
  Since no real user data is provided, generate a compelling, representative risk analysis to showcase the tool's capabilities.
  This should include a risk level, a few key factors you'd typically consider (like 'Sedentary Lifestyle', 'Family History of Heart Disease'), and some generic but helpful recommendations (like 'Increase daily physical activity', 'Incorporate more leafy greens into your diet').
  The goal is to demonstrate the value of a personalized report.
`;

const personalizedAnalysisPrompt = `
  You are an AI health assistant performing a personalized risk analysis based on the user's data.
  Analyze the provided health data carefully: "{{healthData}}".
  Based on this data, determine a risk level (Low, Medium, High), identify the most significant key factors contributing to this risk, and provide a set of clear, actionable recommendations to help the user mitigate these risks.
  Your tone should be helpful, professional, and encouraging. Do not provide a medical diagnosis.
`;

const prompt = ai.definePrompt({
  name: 'analyzeRiskPrompt',
  input: { schema: AnalyzeRiskInputSchema },
  output: { schema: AnalyzeRiskOutputSchema },
  prompt: `
    {{#if healthData}}
      ${personalizedAnalysisPrompt}
    {{else}}
      ${sampleAnalysisPrompt}
    {{/if}}
  `,
});

const analyzeRiskFlow = ai.defineFlow(
  {
    name: 'analyzeRiskFlow',
    inputSchema: AnalyzeRiskInputSchema,
    outputSchema: AnalyzeRiskOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
