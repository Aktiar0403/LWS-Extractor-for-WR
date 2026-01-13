
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ExtractedData } from "../types";

const SYSTEM_PROMPT = `You are a high-precision OCR data extractor for the "Last War" game.

CRITICAL DATA INTEGRITY RULES:
1. ALLIANCE VS NAME SEPARATION: 
   - Alliance tags are ALWAYS contained within square brackets, e.g., [TAG].
   - THE ALLIANCE FIELD: Extract ONLY the text inside the brackets. Output MUST NOT include the brackets [ or ].
   - THE NAME FIELD: Extract the player name. THE NAME FIELD MUST NEVER CONTAIN SQUARE BRACKETS.
   - Example: For "[Vhi] Player123", output: alliance: "Vhi", name: "Player123".
   - Example: For "Player456 [ABC]", output: alliance: "ABC", name: "Player456".
   - If a name appears without brackets, the alliance field must be an empty string.

2. FIELDS:
   - Rank: Extract the numeric rank.
   - Name: Keep all special symbols, emojis, and languages exactly as shown. REMOVE ANY ALLIANCE TAGS.
   - Power: Return as a pure numeric string with NO separators (no commas, no dots).
   - Warzone: Ignore any warzone identifiers in the image.

3. CLEANING:
   - Ensure no trailing spaces.
   - If the name and alliance are clumped together, split them by the bracket boundaries.

Output MUST be a JSON array of objects.`;

export async function processImage(base64Image: string): Promise<ExtractedData[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { text: SYSTEM_PROMPT },
          {
            inlineData: {
              mimeType: 'image/png',
              data: base64Image.split(',')[1] || base64Image
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              rank: { type: Type.NUMBER },
              alliance: { type: Type.STRING },
              name: { type: Type.STRING },
              power: { type: Type.STRING }
            },
            required: ["rank", "name", "power"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as ExtractedData[];
  } catch (error) {
    console.error("Gemini extraction error:", error);
    return [];
  }
}
