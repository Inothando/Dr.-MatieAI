
import { z } from 'zod';
import type { Timestamp } from 'firebase/firestore';


// Schemas and Types for AnalyzeRisk
export const AnalyzeRiskInputSchema = z.object({
  healthData: z.string().describe('A string of user-provided health data, which could include medical history, lab results, lifestyle factors, wearable data, etc. Can be empty.'),
});
export type AnalyzeRiskInput = z.infer<typeof AnalyzeRiskInputSchema>;

export const AnalyzeRiskOutputSchema = z.object({
  riskLevel: z.string().describe('The overall assessed risk level (e.g., Low, Medium, High).'),
  keyFactors: z.array(z.string()).describe('A list of the key factors influencing the risk assessment.'),
  recommendations: z.array(z.string()).describe('A list of actionable recommendations for the user.'),
});
export type AnalyzeRiskOutput = z.infer<typeof AnalyzeRiskOutputSchema>;

// Schemas and Types for SmartHealthCheckup
export const SmartHealthCheckupInputSchema = z.object({
  symptomsInput: z.string().describe("The user's description of their symptoms."),
  feelingEmoji: z.string().optional().describe("An emoji representing how the user is feeling."),
  userLocation: z.object({
    latitude: z.number(),
    longitude: z.number(),
    country: z.string().optional(),
  }).optional().describe("The user's current location to provide geographically relevant advice (e.g., local emergency numbers, prevalent seasonal illnesses)."),
  userId: z.string().optional().describe("The authenticated user's ID."),
  photoDataUri: z.string().optional().describe("A photo of a symptom, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
});
export type SmartHealthCheckupInput = z.infer<typeof SmartHealthCheckupInputSchema>;

export const SmartHealthCheckupOutputSchema = z.object({
  riskLevel: z.string().describe("The assessed risk level (e.g., 'Risk Level: Normal', 'Risk Level: Moderate', 'Risk Level: High', 'Risk Level: Emergency')."),
  possibleCauses: z.string().describe("A summary of possible causes for the user's symptoms, formatted in markdown. For severe cases, this should be a direct warning."),
  advice: z.string().describe("Personalized and safe advice for the user, including next steps and detailed home remedies, formatted in markdown. For severe cases, this must be empty."),
  actionButtons: z.array(z.object({
      label: z.string(),
      action: z.string().describe("A key for the action (e.g., 'selfCare', 'findClinic', 'emergency')."),
  })).describe("A list of suggested action buttons based on the risk level."),
  symptomHistory: z.array(z.object({
      date: z.string(),
      symptoms: z.string(),
      risk: z.string(),
  })).optional().describe("An array containing the current check-up to be added to the user's history."),
});
export type SmartHealthCheckupOutput = z.infer<typeof SmartHealthCheckupOutputSchema>;

// Schemas and Types for RiskBuddy
export const RiskBuddyInputSchema = z.object({
  age: z.number().min(1).max(120).describe("The user's age."),
  riskInput: z.string().describe("The user's description of a risk or concern they are facing."),
  userLocation: z.object({
    latitude: z.number(),
    longitude: z.number(),
    country: z.string().optional(),
  }).optional().describe("The user's current location to provide geographically relevant advice (e.g., local laws, cultural norms, region-specific risks)."),
});
export type RiskBuddyInput = z.infer<typeof RiskBuddyInputSchema>;

export const RiskBuddyOutputSchema = z.object({
  advice: z.string().describe("Structured, clear, and engaging advice for the user, formatted in markdown with short sentences or bullet points. Use light emojis like 🛡️, 💡."),
  references: z.object({
    law: z.string().optional().describe("A relevant South African law reference if applicable. Example: 'In South Africa, the legal age of consent is 16 (Criminal Law Sexual Offences and Related Matters Amendment Act 32 of 2007).'"),
    study: z.string().optional().describe("A relevant study reference if a credible one is available. Example: 'A study by [Author] (Year) supports this approach.'"),
  }).optional().describe("Optional legal or academic references to support the advice."),
  encouragement: z.string().optional().describe("Encouragement for the user to explore other relevant features of the app. Example: '💡 Check out 'Mind Care', 'Health Buddies', or 'Easy Booking' for more guidance.'"),
});
export type RiskBuddyOutput = z.infer<typeof RiskBuddyOutputSchema>;

// Schema and Types for SuggestProvider
export const SuggestProviderInputSchema = z.object({
  symptom: z.string().describe('A user-provided symptom or health concern.'),
});
export type SuggestProviderInput = z.infer<typeof SuggestProviderInputSchema>;

export const SuggestProviderOutputSchema = z.object({
  provider: z.string().describe('The suggested healthcare provider specialty (e.g., "Cardiologist").'),
});
export type SuggestProviderOutput = z.infer<typeof SuggestProviderOutputSchema>;

// Schemas and Types for Journal
export const JournalEntrySchema = z.object({
    id: z.string().optional(),
    text: z.string(),
    mood: z.string(),
    createdAt: z.date().optional(),
});
export type JournalEntry = z.infer<typeof JournalEntrySchema>;


// Schemas and Types for Health Buddies
export interface Post {
    id: string;
    authorId: string;
    authorName: string;
    authorAvatar: string;
    text: string;
    feeling: string | null;
    location: { lat: number; lng: number; name: string } | null;
    isEmergency: boolean;
    isPublic: boolean;
    media: { url: string; type: 'image' | 'video' }[];
    tags: string[];
    mentions: string[]; // array of user IDs
    reactions: { [key: string]: number }; // e.g., { love: 12, clap: 5 }
    commentCount: number;
    createdAt: Timestamp;
    postTypeLabel: string;
    shortLabel: string;
}

// Schemas and Types for Emergency Contacts
export interface EmergencyContact {
    id:string;
    name: string;
    phone: string;
    email?: string | null;
}

// Schemas and Types for Provider Profile
export const ProviderProfileSchema = z.object({
    name: z.string().min(1, "Name is required."),
    profileImageUrl: z.string().url().nullable().optional(),
    organization: z.string().optional(),
    country: z.string().min(1, "Country is required."),
    city: z.string().optional(),
    category: z.string().min(1, "Specialty is required."),
    qualifications: z.array(z.string()).optional(),
    yearsOfExperience: z.number().optional(),
    languages: z.array(z.string()).optional(),
    bio: z.object({
        short: z.string().optional(),
        long: z.string().optional(),
    }).optional(),
    consultationTypes: z.array(z.enum(["Virtual", "In-Person", "Home Visit"])).optional(),
    isAvailableNow: z.boolean().optional(),
    isVerified: z.boolean().optional(),
    subscription: z.object({
        plan: z.enum(["MatiePro", "MatieClinic", "MatieEnterprise"]),
        status: z.enum(["active", "past_due", "inactive"]),
        nextBillingDate: z.any().optional()
    }).optional()
});
export type ProviderProfile = z.infer<typeof ProviderProfileSchema>;

// Schemas and Types for Appointments
export const AppointmentSchema = z.object({
  id: z.string().optional(),
  userId: z.string(),
  userName: z.string(),
  providerId: z.string(),
  providerName: z.string(),
  appointmentType: z.enum(["Virtual", "In-Person"]),
  preferredDate: z.string(),
  preferredTime: z.string(),
  reason: z.string().optional(),
  status: z.enum(["pending", "accepted", "declined", "completed", "canceled"]),
  videoCallId: z.string(),
  createdAt: z.any(), // Allow server timestamp
});
export type Appointment = z.infer<typeof AppointmentSchema>;
