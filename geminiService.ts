
import { GoogleGenAI } from "@google/genai";

export async function editImage(prompt: string, base64Image: string, mimeType: string): Promise<string> {
  // Use the API key from the environment
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please ensure it is configured.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Extract pure base64 data by removing the data:image/...;base64, prefix
  const base64Data = base64Image.split(',')[1];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No response from the AI model.");
    }

    // Iterate through parts to find the resulting image
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }

    throw new Error("The AI provided a text response but no edited image. Try refining your prompt.");
  } catch (error: any) {
    console.error("Gemini Edit Error:", error);
    throw new Error(error.message || "An unexpected error occurred during image processing.");
  }
}
