import { GoogleGenAI } from "@google/genai";
import { ProcessedImage } from "../types";

const GEMINI_MODEL = 'gemini-2.5-flash-image';

export const editImageWithGemini = async (
  image: ProcessedImage,
  prompt: string
): Promise<ProcessedImage> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    // Strip the data URL prefix (e.g., "data:image/jpeg;base64,") to get just the base64 data
    const base64Data = image.data.split(',')[1];
    
    if (!base64Data) {
        throw new Error("Invalid image data");
    }

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: image.mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    // Iterate through parts to find the image
    const parts = response.candidates?.[0]?.content?.parts;
    
    if (!parts) {
      throw new Error("No content generated");
    }

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return {
            data: `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`,
            mimeType: part.inlineData.mimeType || 'image/png'
        };
      }
    }

    throw new Error("No image found in response");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
