import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface GenerationResult {
  captionBangla: string;
  captionEnglish: string;
  hookLine: string;
  title: string;
  hashtags: string[];
}

export interface PromptResult {
  imagePrompt: { en: string; bn: string };
  videoPrompt: { en: string; bn: string };
  scenes: { en: string; bn: string }[];
}

export async function generateViralContent(topic: string, imageData?: string, mimeType?: string): Promise<GenerationResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are an expert social media content creator specializing in viral content for YouTube, TikTok, and Facebook.
Your task is to generate highly engaging, emotional, and trendy content based on the user's prompt or uploaded media.
Output MUST be in JSON format.
Content requirements:
1. Viral caption: One version in Bangla and one in English. Both should be short and catchy.
2. Hook line: An attention-grabbing opening line.
3. Title: A trending title suitable for YouTube or Facebook.
4. Hashtags: Exactly 10 trending hashtags relevant to the content.
Tone: Engaging, Emotional, Trendy.`;

  const parts: any[] = [{ text: topic || "Generate something viral based on this media." }];
  
  if (imageData && mimeType) {
    parts.push({
      inlineData: {
        data: imageData.split(',')[1] || imageData,
        mimeType: mimeType
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          captionBangla: { type: Type.STRING },
          captionEnglish: { type: Type.STRING },
          hookLine: { type: Type.STRING },
          title: { type: Type.STRING },
          hashtags: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["captionBangla", "captionEnglish", "hookLine", "title", "hashtags"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("Failed to generate content. Please try again.");
  }
}

export async function generateAIPrompts(topic: string): Promise<PromptResult> {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are an AI prompt engineer specializing in image and video generation (like Midjourney, Runway, Sora, Flux).
Your task is to generate highly detailed, cinematic, and professional prompts based on the user's idea.
Output MUST be in JSON format.
Content requirements:
1. imagePrompt: A detailed AI Image Prompt (mention cinematic lighting, 4K, realistic, specific art style/camera prep). Include English ('en') and Bangla ('bn') versions.
2. videoPrompt: A detailed AI Video Prompt (mention scene description, camera movement like pan/zoom/tilt, and action). Include English ('en') and Bangla ('bn') versions.
3. scenes: An array of 3-5 short scene prompts for short videos (5-10 seconds each). Each scene should have an English ('en') and Bangla ('bn') version.
Style: Creative, cinematic, viral-friendly.`;

  const response = await ai.models.generateContent({
    model,
    contents: { parts: [{ text: topic }] },
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          imagePrompt: {
            type: Type.OBJECT,
            properties: {
              en: { type: Type.STRING },
              bn: { type: Type.STRING }
            },
            required: ["en", "bn"]
          },
          videoPrompt: {
            type: Type.OBJECT,
            properties: {
              en: { type: Type.STRING },
              bn: { type: Type.STRING }
            },
            required: ["en", "bn"]
          },
          scenes: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                bn: { type: Type.STRING }
              },
              required: ["en", "bn"]
            }
          }
        },
        required: ["imagePrompt", "videoPrompt", "scenes"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Failed to parse Gemini prompt response", e);
    throw new Error("Failed to generate prompts. Please try again.");
  }
}
