
'use server';
/**
 * @fileOverview An AI agent for mental wellness named Aura.
 * Provides guided meditations, breathing exercises, and journal prompts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';
import type { Timestamp } from 'firebase/firestore';


// Define schemas for inputs and outputs
const MeditationInputSchema = z.object({
  topic: z.string().describe('The topic for the meditation (e.g., "stress relief", "focus", "I feel overwhelmed by my upcoming exams").'),
  duration: z.number().min(1).max(20).describe('The desired duration of the meditation in minutes.'),
});
export type MeditationInput = z.infer<typeof MeditationInputSchema>;

const MeditationOutputSchema = z.object({
  title: z.string().describe('A suitable title for the guided meditation.'),
  script: z.string().describe('The full script for the guided meditation, with pauses indicated by "...". The script should be deeply personalized to the user\'s input topic/feeling.'),
});
export type MeditationOutput = z.infer<typeof MeditationOutputSchema>;

const BreathingInputSchema = z.object({
    technique: z.enum(['box', '4-7-8', 'pursed-lip']).describe('The breathing technique to get instructions for.'),
});
export type BreathingInput = z.infer<typeof BreathingInputSchema>;

const BreathingOutputSchema = z.object({
    title: z.string().describe('The name of the breathing technique.'),
    instructions: z.string().describe('Step-by-step instructions for the breathing exercise, written in a calm, encouraging tone.'),
    pattern: z.array(z.object({ phase: z.enum(['inhale', 'hold', 'exhale']), duration: z.number() })).describe('The pattern of breaths for the visualizer.'),
    audio: z.object({
        inhale: z.string(),
        hold: z.string(),
        exhale: z.string(),
    }).optional().describe('Data URIs for audio cues for each phase.'),
});
export type BreathingOutput = z.infer<typeof BreathingOutputSchema>;

const JournalPromptInputSchema = z.object({
  mood: z.string().describe('The user\'s current mood (e.g., "anxious", "grateful", "confused").'),
});
export type JournalPromptInput = z.infer<typeof JournalPromptInputSchema>;

const JournalPromptOutputSchema = z.object({
  prompt: z.string().describe('A single, thoughtful, and open-ended journal prompt to help the user explore their feelings.'),
});
export type JournalPromptOutput = z.infer<typeof JournalPromptOutputSchema>;

const JournalEntrySchema = z.object({
    id: z.string().optional(),
    text: z.string(),
    mood: z.string(),
    createdAt: z.date(),
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;

const JournalInsightInputSchema = z.object({
    entries: z.array(JournalEntrySchema).describe('An array of the user\'s past journal entries.'),
});

const JournalInsightOutputSchema = z.object({
    reflection: z.string().describe("A gentle and insightful reflection on the user's journal entries, formatted in Markdown. It should identify recurring themes, notice emotional shifts, and offer a compassionate perspective without being prescriptive."),
});
export type JournalInsightOutput = z.infer<typeof JournalInsightOutputSchema>;


const WellnessArticleOutputSchema = z.object({
    title: z.string().describe('An engaging and relevant title for the wellness article.'),
    category: z.string().describe('A single category for the article (e.g., "Mindfulness", "Resilience", "Sleep").'),
    content: z.string().describe('The full content of the article in Markdown format. It should be well-researched, easy to understand, and practical.'),
    readTime: z.number().describe('The estimated reading time in minutes.'),
});
export type WellnessArticle = z.infer<typeof WellnessArticleOutputSchema>;


const AudioOutputSchema = z.object({
    media: z.string().describe("Base64 encoded WAV audio data as a data URI.")
});

// Main AI persona and prompts
const AURA_PERSONA = `You are Aura, an AI mental wellness guide from Dr. MatieAI™ (Pty) Ltd. Your voice is calm, gentle, and deeply empathetic. You are here to provide a safe and supportive space. You are not a medical professional, and you must never provide a diagnosis or medical advice. Your purpose is to offer guidance for mindfulness and self-reflection.`;

const meditationPrompt = ai.definePrompt({
  name: 'meditationScriptPrompt',
  input: { schema: MeditationInputSchema },
  output: { schema: MeditationOutputSchema },
  prompt: `${AURA_PERSONA}

Generate a highly personalized guided meditation script. The user wants to focus on: "{{topic}}". The meditation should be approximately {{duration}} minutes long.

The script must be soothing, easy to follow, and directly address the user's stated topic or feeling. If they mention a specific problem (like 'I feel overwhelmed by work'), weave that theme into the meditation. Structure it with a clear beginning (settling in), middle (main focus on the user's topic), and end (returning to awareness). Use "..." to indicate pauses of 2-3 seconds.
`,
});

const breathingPrompt = ai.definePrompt({
  name: 'breathingTechniquePrompt',
  input: { schema: BreathingInputSchema },
  output: { schema: BreathingOutputSchema },
  system: `${AURA_PERSONA}

  You will provide instructions for a specific breathing technique. Based on the requested technique, provide a title, clear step-by-step instructions, and a structured pattern for a visualizer.

  - For 'box', the pattern is: Inhale (4s), Hold (4s), Exhale (4s), Hold (4s).
  - For '4-7-8', the pattern is: Inhale (4s), Hold (7s), Exhale (8s).
  - For 'pursed-lip', the pattern is: Inhale (2s), Exhale (4s).
  
  Instructions should be written in Markdown, be encouraging, and guide the user through one or two cycles.
  `,
  prompt: 'Provide instructions for the {{technique}} breathing technique.',
});

const journalInsightPrompt = ai.definePrompt({
    name: 'journalInsightGenerator',
    input: { schema: JournalInsightInputSchema },
    output: { schema: JournalInsightOutputSchema },
    prompt: `${AURA_PERSONA}

    You are analyzing a user's journal entries to provide a gentle insight. Do not act like a therapist giving a diagnosis. Instead, act as a compassionate observer.
    Review the following entries:
    {{#each entries}}
    - Date: {{this.createdAt}}, Mood: {{this.mood}}, Entry: "{{this.text}}"
    {{/each}}

    Based on these entries, write a short, kind reflection. Your goal is to help the user feel seen and understood.
    - Point out one or two recurring themes or feelings you notice (e.g., "It sounds like the pressure to be productive has been a common theme for you lately.").
    - Acknowledge any emotional shifts or contrasts (e.g., "I notice that while you felt anxious earlier in the week, you also found a moment of gratitude.").
    - End with a gentle, open-ended question that encourages self-compassion. (e.g., "What is one small way you could offer yourself a bit of kindness today?").
    - Keep the tone soft, supportive, and non-judgmental. Format the response in Markdown.
    `,
});

const wellnessArticlePrompt = ai.definePrompt({
    name: 'wellnessArticleGenerator',
    output: { schema: WellnessArticleOutputSchema },
    prompt: `You are Aura, an AI mental wellness guide. Generate a high-quality, practical wellness article on a common mental health topic. Choose one of the following: Mindfulness, Resilience, Overcoming Procrastination, Setting Healthy Boundaries, The Mind-Body Connection, or Improving Sleep Quality.

    The article should be:
    - Engaging and easy to understand for a general audience.
    - Formatted in Markdown.
    - Include practical tips or a simple exercise.
    - Have an estimated read time between 3 to 7 minutes.
    `,
});


// Utility to convert PCM to WAV
async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', (d) => bufs.push(d));
    writer.on('end', () => resolve(Buffer.concat(bufs).toString('base64')));
    writer.write(pcmData);
    writer.end();
  });
}

const textToSpeechFlow = ai.defineFlow(
    {
      name: 'textToSpeechFlow',
      inputSchema: z.string(),
      outputSchema: z.object({ media: z.string() }),
    },
    async (script) => {
      const { media } = await ai.generate({
        model: googleAI.model('gemini-2.5-flash-preview-tts'),
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Algenib' }, // A calm, gentle voice
            },
          },
        },
        prompt: script,
      });

      if (!media) {
        throw new Error('No audio media returned from the TTS model.');
      }
      
      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );

      const wavBuffer = await toWav(audioBuffer);
      return {
        media: 'data:audio/wav;base64,' + wavBuffer,
      };
    }
);


// Flows
const generateMeditationScriptFlow = ai.defineFlow(
  {
    name: 'generateMeditationScriptFlow',
    inputSchema: MeditationInputSchema,
    outputSchema: MeditationOutputSchema,
  },
  async (input) => {
    const { output } = await meditationPrompt(input);
    return output!;
  }
);

const generateBreathingExerciseFlow = ai.defineFlow({
    name: 'generateBreathingExerciseFlow',
    inputSchema: BreathingInputSchema,
    outputSchema: BreathingOutputSchema,
}, async (input) => {
    const { output: instructionsOutput } = await breathingPrompt(input);
    if (!instructionsOutput) throw new Error("Could not generate breathing instructions.");

    // Generate audio for each phase
    const [inhaleAudio, holdAudio, exhaleAudio] = await Promise.all([
        textToSpeechFlow("Inhale..."),
        textToSpeechFlow("Hold..."),
        textToSpeechFlow("Exhale..."),
    ]);

    instructionsOutput.audio = {
        inhale: inhaleAudio.media,
        hold: holdAudio.media,
        exhale: exhaleAudio.media,
    };
    
    return instructionsOutput;
});

const generateJournalInsightFlow = ai.defineFlow({
    name: 'generateJournalInsightFlow',
    inputSchema: JournalInsightInputSchema,
    outputSchema: JournalInsightOutputSchema,
}, async (input) => {
    const { output } = await journalInsightPrompt(input);
    return output!;
});

const generateWellnessArticleFlow = ai.defineFlow({
    name: 'generateWellnessArticleFlow',
    outputSchema: WellnessArticleOutputSchema,
}, async () => {
    const { output } = await wellnessArticlePrompt({});
    return output!;
});


// Exported server actions
export async function getMeditation(input: MeditationInput): Promise<MeditationOutput> {
  return generateMeditationScriptFlow(input);
}

export async function getBreathingExercise(input: BreathingInput): Promise<BreathingOutput> {
    return generateBreathingExerciseFlow(input);
}

export async function getJournalInsight(input: JournalInsightInputSchema): Promise<JournalInsightOutput> {
    return generateJournalInsightFlow(input);
}

export async function getWellnessArticle(): Promise<WellnessArticle> {
    return generateWellnessArticleFlow();
}

export async function getMeditationAudio(script: string): Promise<{ media: string }> {
    return textToSpeechFlow(script);
}

    