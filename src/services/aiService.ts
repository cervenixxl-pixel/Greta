import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY as string 
});

export const generateSocialPostContent = async (platform: string, topic: string): Promise<{ content: string, imagePrompt: string } | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a high-engagement ${platform} post about ${topic} for a successful modern food truck business called 'Terra Eats'. 
      Include relevant emojis and hashtags. 
      Also provide a detailed image generation prompt for this post.
      Return the result in JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            content: { type: Type.STRING, description: "The social media post caption content" },
            imagePrompt: { type: Type.STRING, description: "Detailed prompt for generating an image for this post" }
          },
          required: ["content", "imagePrompt"]
        }
      }
    });

    const result = JSON.parse(response.text);
    return result;
  } catch (error) {
    console.error("AI Post Generation failed:", error);
    return null;
  }
};

export const generateSocialImage = async (prompt: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("AI Social Image Generation failed:", error);
    return null;
  }
};
