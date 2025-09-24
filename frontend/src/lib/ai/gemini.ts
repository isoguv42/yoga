import { GoogleGenerativeAI } from "@google/generative-ai";

let geminiClient: GoogleGenerativeAI | null = null;

function getApiKey() {
  const key = process.env.GOOGLE_GEMINI_API_KEY;
  if (!key) {
    throw new Error("Missing GOOGLE_GEMINI_API_KEY environment variable.");
  }

  return key;
}

export function getGeminiClient() {
  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(getApiKey());
  }

  return geminiClient;
}

