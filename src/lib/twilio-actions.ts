
'use server';

import 'dotenv/config';
import Twilio from 'twilio';

const AccessToken = Twilio.jwt.AccessToken;
const VideoGrant = AccessToken.VideoGrant;

// Ensure your environment variables are loaded
const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
const twilioApiKey = process.env.TWILIO_API_KEY;
const twilioApiSecret = process.env.TWILIO_API_SECRET;

export async function getTwilioToken(identity: string, room: string): Promise<string> {
  if (!twilioAccountSid || !twilioApiKey || !twilioApiSecret) {
    throw new Error('Twilio credentials are not set in the environment variables.');
  }

  // Create an access token
  const token = new AccessToken(
    twilioAccountSid,
    twilioApiKey,
    twilioApiSecret,
    { identity: identity }
  );

  // Create a video grant
  const videoGrant = new VideoGrant({
    room: room,
  });

  // Add the grant to the token
  token.addGrant(videoGrant);

  // Serialize the token to a JWT
  return token.toJwt();
}
