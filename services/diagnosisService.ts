
import { GoogleGenAI, Type } from "@google/genai";
import type { DiagnosisResult } from '../types';

// Fallback mock data for when API key is not available.
const MOCK_DIAGNOSIS: DiagnosisResult = {
  diagnoses: [
    {
      condition: "Pneumonia",
      probability: 0.78,
      attentionArea: { x: 65, y: 55, radius: 15 },
    },
    {
      condition: "Cardiomegaly",
      probability: 0.45,
      attentionArea: { x: 45, y: 60, radius: 20 },
    },
    {
      condition: "Nodules",
      probability: 0.21,
      attentionArea: { x: 30, y: 40, radius: 5 },
    },
    {
      condition: "Normal",
      probability: 0.15,
      attentionArea: { x: 50, y: 50, radius: 30 },
    },
  ],
};

const diagnosisSchema = {
  type: Type.OBJECT,
  properties: {
    diagnoses: {
      type: Type.ARRAY,
      description: "A list of possible medical conditions and their probabilities.",
      items: {
        type: Type.OBJECT,
        properties: {
          condition: {
            type: Type.STRING,
            description: "The name of the medical condition.",
          },
          probability: {
            type: Type.NUMBER,
            description: "The probability of the condition, from 0.0 to 1.0.",
          },
          attentionArea: {
            type: Type.OBJECT,
            description: "The area of the image the model focused on for this diagnosis.",
            properties: {
              x: { type: Type.NUMBER, description: "Center X coordinate as a percentage (0-100)." },
              y: { type: Type.NUMBER, description: "Center Y coordinate as a percentage (0-100)." },
              radius: { type: Type.NUMBER, description: "Radius of the attention circle as a percentage of image width (1-25)." },
            },
            required: ["x", "y", "radius"],
          },
        },
        required: ["condition", "probability", "attentionArea"],
      },
    },
  },
  required: ["diagnoses"],
};

/**
 * Simulates a call to a backend model by using Gemini to generate plausible diagnosis data.
 * @param _base64Image - The base64 encoded image string. It's not used by Gemini but would be sent to a real backend.
 * @returns A promise that resolves to a DiagnosisResult.
 */
export async function getDiagnosis(_base64Image: string): Promise<DiagnosisResult> {
  // A real implementation would send the base64Image to a backend endpoint.
  // Here we use Gemini to generate mock data, ignoring the image for simplicity.

  if (!process.env.API_KEY) {
    console.warn("API_KEY environment variable not set. Using mock data.");
    return new Promise(resolve => setTimeout(() => resolve(MOCK_DIAGNOSIS), 1500));
  }
  
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Analyze the provided chest X-ray and generate a list of 3-5 potential diagnoses with their probabilities and corresponding attention map coordinates. The patient is a 65-year-old male with a history of smoking and a persistent cough. One of the probabilities should be high (e.g., > 0.7).",
      config: {
        systemInstruction: "You are a simulated medical diagnostic AI. Your task is to generate plausible-looking diagnostic data for a chest X-ray. The output must be a JSON object that strictly adheres to the provided schema. Do not provide any real medical advice or any text outside of the JSON object.",
        responseMimeType: "application/json",
        responseSchema: diagnosisSchema,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText) as DiagnosisResult;

    // Sort diagnoses by probability in descending order
    result.diagnoses.sort((a, b) => b.probability - a.probability);

    return result;
  } catch (error) {
    console.error("Error calling Gemini API, falling back to mock data.", error);
    return MOCK_DIAGNOSIS;
  }
}
