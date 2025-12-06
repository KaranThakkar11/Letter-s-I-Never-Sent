import { GoogleGenAI, Modality } from "@google/genai";
import { TEXT_MODEL, TTS_MODEL, WELCOME_MESSAGE } from "../constants";
import { base64ToArrayBuffer, pcmToWavBlobUrl } from "../utils/audioUtils";

let ai: GoogleGenAI | null = null;

const getAI = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }
  return ai;
};

export const generateRomanticCaption = async (city: string): Promise<string> => {
  try {
    const client = getAI();
    const prompt = `Generate a single, short, romantic and poetic social media caption (under 25 words) for the book 'Letters I Never Sent: A Love Story' being delivered to a reader in the city of ${city}. Focus on the emotional connection, destiny, and the city's atmosphere. Keep it elegant and magical.`;
    
    const response = await client.models.generateContent({
      model: TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction: "You are a poetic social media content generator for a romance book.",
        temperature: 0.8
      }
    });

    return response.text?.trim() || "Love knows no distance, and soon these letters will find you.";
  } catch (error) {
    console.error("Caption generation error:", error);
    return "The stars have aligned to bring this story to you.";
  }
};

export const getAuthorWelcomeAudio = async (): Promise<string | null> => {
  try {
    const client = getAI();
    const response = await client.models.generateContent({
      model: TTS_MODEL,
      contents: { parts: [{ text: WELCOME_MESSAGE }] },
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Fenrir' },
            },
        },
      }
    });

    const audioPart = response.candidates?.[0]?.content?.parts?.[0];
    if (audioPart?.inlineData?.data) {
        // Default sample rate for Gemini TTS is often 24000, but let's check mimeType if possible
        // Usually it's audio/pcm;rate=24000
        const sampleRate = 24000;
        const arrayBuffer = base64ToArrayBuffer(audioPart.inlineData.data);
        return pcmToWavBlobUrl(arrayBuffer, sampleRate);
    }
    return null;
  } catch (error) {
    console.error("TTS generation error:", error);
    return null;
  }
};