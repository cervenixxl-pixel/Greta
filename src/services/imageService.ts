import { GoogleGenAI } from "@google/genai";

// Initialize the API with the key from our environment
// AI Studio automatically provides GEMINI_API_KEY
const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY as string 
});

export const generateMenuItemImage = async (name: string, description: string): Promise<string | null> => {
  try {
    const prompt = `A professional, high-quality, delicious-looking photorealistic food photography of ${name}. ${description}. The lighting should be soft and appetizing, centered composition, on a clean background that matches a premium restaurant aesthetic. Photorealistic, 4k resolution.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }

    return null;
  } catch (error) {
    console.error("AI Image Generation failed:", error);
    return null;
  }
};
