import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { AspectRatio, BusinessProfile, VideoAspectRatio, ViralVideoBlueprint } from '../types';

// This is a placeholder. In a real app, this would be handled by the environment.
if (!process.env.API_KEY) {
  // In a real scenario, the build process would handle this.
  // For this context, we can use a placeholder, but API calls will fail without a valid key.
  process.env.API_KEY = "YOUR_API_KEY_HERE"; 
}

const getAIClient = () => {
  // Always create a new client to ensure the latest API key from the aistudio dialog is used.
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const generateVideoIdeas = async (profile: BusinessProfile, topic: string): Promise<ViralVideoBlueprint[]> => {
  const ai = getAIClient();
  const prompt = `
    You are an expert viral video strategist for local businesses, specializing in short-form content for platforms like TikTok and Instagram Reels.
    Your task is to generate 3 complete and distinct video blueprints based on the provided business details and video topic.

    You MUST follow the structure of the "Viral Video Checklist" for EACH blueprint and return your response as a single JSON object containing an array of these blueprints called "blueprints".

    Business Details:
    - Name: ${profile.name}
    - Type: ${profile.type}
    - Location: ${profile.city}, ${profile.zip}
    - Brand Voice: ${profile.tone}

    Video Topic: ${topic}

    For each of the 3 blueprints, provide the following structured details:

    1.  **title**: A catchy, short title for the video idea.
    2.  **concept**: The core idea. It must be VALUABLE.
        -   **relatable**: Explain in one sentence why this is relatable to a local audience.
        -   **relevant**: Explain in one sentence why this is timely or relevant now.
        -   **shareable**: Explain in one sentence what makes it shareable (e.g., funny, educational, shocking).
    3.  **hook**: The first 3 seconds, designed to generate extreme curiosity.
        -   **visualHook**: A compelling visual description for the opening shot.
        -   **verbalHook**: The first line spoken. Should be attention-grabbing.
        -   **textHook**: Bold, on-screen text/title that appears immediately.
    4.  **script**: A concise script broken into scenes.
        -   Each scene must have a 'scene' number, a 'visual' description, and a 'dialogue' part.
        -   Ensure a new scene/visual change happens roughly every 5 seconds (The 5-second Rule).
        -   The tone should reflect the "120% energy" rule.
    5.  **outro**: A strong ending to maximize watch time.
        -   **highNoteCut**: Describe the peak moment where the video should abruptly end.
        -   **callToAction**: A direct Call to Action. Must include "Find us on Google Maps — link in bio."
    6.  **posting**: Details for the post itself.
        -   **caption**: A compelling caption that encourages engagement (e.g., asks a question).
        -   **hashtags**: An array of 3-5 relevant geo-optimized hashtags for ${profile.city}.
        -   **audioSuggestion**: A suggestion to use a trending audio track on the platform.
  `;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      blueprints: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: ["title", "concept", "hook", "script", "outro", "posting"],
          properties: {
            title: { type: Type.STRING },
            concept: {
              type: Type.OBJECT,
              properties: {
                relatable: { type: Type.STRING },
                relevant: { type: Type.STRING },
                shareable: { type: Type.STRING },
              },
            },
            hook: {
              type: Type.OBJECT,
              properties: {
                visualHook: { type: Type.STRING },
                verbalHook: { type: Type.STRING },
                textHook: { type: Type.STRING },
              },
            },
            script: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  scene: { type: Type.NUMBER },
                  visual: { type: Type.STRING },
                  dialogue: { type: Type.STRING },
                },
              },
            },
            outro: {
              type: Type.OBJECT,
              properties: {
                highNoteCut: { type: Type.STRING },
                callToAction: { type: Type.STRING },
              },
            },
            posting: {
              type: Type.OBJECT,
              properties: {
                caption: { type: Type.STRING },
                hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                audioSuggestion: { type: Type.STRING },
              },
            },
          },
        },
      },
    },
  };

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    }
  });

  try {
    const jsonResponse = JSON.parse(response.text);
    return jsonResponse.blueprints || [];
  } catch (e) {
    console.error("Failed to parse JSON response from Gemini:", response.text);
    throw new Error("Received an invalid format from the AI. Please try again.");
  }
};

export const generateImage = async (prompt: string, aspectRatio: AspectRatio) => {
  const ai = getAIClient();
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio,
    },
  });
  const base64ImageBytes = response.generatedImages[0].image.imageBytes;
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

export const editImage = async (base64Image: string, mimeType: string, prompt: string) => {
    const ai = getAIClient();
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType,
        },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
    }
    throw new Error("No image generated from edit.");
};

export const analyzeImage = async (base64Image: string, mimeType: string, prompt: string) => {
    const ai = getAIClient();
    const imagePart = {
        inlineData: {
            data: base64Image,
            mimeType: mimeType,
        },
    };
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
    });

    return response.text;
};

export const generateVideo = async (prompt: string, aspectRatio: VideoAspectRatio) => {
    const ai = getAIClient();
    let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt: prompt,
        config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio
        }
    });

    while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000));
        operation = await ai.operations.getVideosOperation({ operation: operation });
    }
    
    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
        throw new Error("Video generation failed or returned no URI.");
    }
    
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const videoBlob = await response.blob();
    return URL.createObjectURL(videoBlob);
};

export const groundedSearch = async (query: string, useMaps: boolean, location?: {lat: number, lng: number}) => {
    const ai = getAIClient();
    const tools = [];
    if (useMaps) tools.push({googleMaps: {}});
    else tools.push({googleSearch: {}});

    const config: any = { tools };
    if (useMaps && location) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: location.lat,
                    longitude: location.lng,
                }
            }
        }
    }

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: query,
        config,
    });
    
    return {
        text: response.text,
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
};

export const quickTask = async (prompt: string) => {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        contents: prompt
    });
    return response.text;
};

export const generateSpeech = async (text: string) => {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio data returned");
    return base64Audio;
};

export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
    const ai = getAIClient();
    
    const arrayBuffer = await audioBlob.arrayBuffer();
    const base64Audio = btoa(new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ''));

    const audioPart = {
        inlineData: {
            data: base64Audio,
            mimeType: audioBlob.type,
        },
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [audioPart, {text: "Transcribe this audio."}] },
    });

    return response.text;
};