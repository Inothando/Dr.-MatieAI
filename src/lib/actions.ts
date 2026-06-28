
"use server";

import { getRiskAssessmentPreview } from "@/ai/flows/risk-radar-preview-response";
import { analyzeRisk as analyzeRiskFlow } from "@/ai/flows/analyze-risk-flow";
import { smartHealthCheckup as smartHealthCheckupFlow } from "@/ai/flows/smart-health-checkup-flow";
import { getRiskBuddyAdvice as getRiskBuddyAdviceFlow } from "@/ai/flows/risk-buddy-flow";
import { initializeFirebase } from "@/firebase";
import { collection, addDoc, serverTimestamp, query, where, getDocs } from "firebase/firestore";
import type { 
  AnalyzeRiskInput, 
  AnalyzeRiskOutput, 
  SmartHealthCheckupInput, 
  SmartHealthCheckupOutput, 
  RiskBuddyInput, 
  RiskBuddyOutput 
} from './types';
import sgMail from '@sendgrid/mail';
import 'dotenv/config';


// Re-export types for convenience in client components
export type { 
  AnalyzeRiskInput, 
  AnalyzeRiskOutput, 
  SmartHealthCheckupInput, 
  SmartHealthCheckupOutput, 
  RiskBuddyInput, 
  RiskBuddyOutput 
};

// Server Actions
export async function getRiskPreview() {
  return await getRiskAssessmentPreview({ dummyData: "Example user data" });
}

export async function analyzeRisk(input: AnalyzeRiskInput): Promise<AnalyzeRiskOutput> {
    return await analyzeRiskFlow(input);
}

export async function smartHealthCheckup(input: SmartHealthCheckupInput): Promise<SmartHealthCheckupOutput> {
    return await smartHealthCheckupFlow(input);
}

export async function addSubscriber(email: string) {
  if (!email) {
    return { success: false, error: "Email is required." };
  }
  
  const { firestore } = initializeFirebase();

  // Check if email already exists to avoid duplicate welcome emails
  try {
    const subscribersCol = collection(firestore, "subscribers");
    const q = query(subscribersCol, where("email", "==", email));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      // User is already in the database, so we don't need to do anything else.
      return { success: true, message: "User is already subscribed." };
    }
  } catch (error) {
     console.error("Error checking for existing subscriber: ", error);
     // Proceed with caution, but don't block the subscription.
  }

  // 1. Store email in Firestore
  try {
    await addDoc(collection(firestore, "subscribers"), {
      email: email,
      subscribedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding subscriber to Firestore: ", error);
    // Continue to send email even if Firestore fails, as email is the primary goal.
  }

  // 2. Send welcome email with SendGrid
  if (!process.env.SENDGRID_API_KEY) {
      console.error("SendGrid API key not found. Cannot send email.");
      // Even if email fails, we consider it a success if they are in the DB.
      return { success: true, message: "Subscribed, but welcome email could not be sent due to server configuration." };
  }
  
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);

  const msg = {
    to: email,
    from: 'contact@drmatieai.online', // Use your verified sender
    subject: 'Welcome to Dr. MatieAI!',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; padding: 20px;">
        <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e0e0e0;">
            <h1 style="color: #2a6df5; font-size: 24px;">Welcome to the Dr. MatieAI™ Family!</h1>
        </div>
        <div style="padding: 20px 0;">
            <p>Hi there,</p>
            <p>Thank you for joining our waitlist and for being one of the first to embark on this journey to revolutionize healthcare.</p>
            <p>We're working tirelessly to build a future where proactive, personalized, and accessible healthcare is a reality for everyone, everywhere.</p>
            <p>We will notify you as soon as we launch. Stay tuned for exciting updates!</p>
            <br>
            <p>Warmly,</p>
            <p><strong>The Dr. MatieAI™ Team</strong></p>
        </div>
        <div style="text-align: center; font-size: 12px; color: #999; padding-top: 20px; border-top: 1px solid #e0e0e0;">
            <p>Dr. MatieAI™ (Pty) Ltd</p>
            <p>Health without borders.</p>
        </div>
      </div>
    `,
  };

  try {
    await sgMail.send(msg);
    return { success: true };
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // The user is still in the database, so this is a partial success.
    return { success: true, message: "Subscribed, but welcome email failed to send." };
  }
}

export async function getRiskBuddyAdvice(input: RiskBuddyInput): Promise<RiskBuddyOutput> {
  return getRiskBuddyAdviceFlow(input);
}
