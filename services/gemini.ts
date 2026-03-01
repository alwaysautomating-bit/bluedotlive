
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SearchParams } from "../types";

const API_KEY = process.env.API_KEY || "";

export const fetchLiveMusicEvents = async (params: SearchParams): Promise<{ text: string; sources: any[] }> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `
    Find upcoming live music events happening in ${params.location || 'nearby'} within a ${params.radius} mile radius.
    Filter results for ${params.genre !== 'All' ? params.genre : 'any music genre'}.
    The user's price preference is ${params.price !== 'Any' ? params.price : 'any price range'}.
    
    Provide a list of at least 5-8 real, upcoming events. 
    For each event, include:
    1. Event Title
    2. Venue Name
    3. Date and Time
    4. Music Genre
    5. Approximate Price
    6. A short, calm description of the vibe.
    
    Use a clean Markdown format. Focus on clarity and practical details.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || 'Source',
      uri: chunk.web?.uri || '#'
    })) || [];

    return {
      text: response.text || "No events found. Try adjusting your filters.",
      sources: sources
    };
  } catch (error) {
    console.error("Error fetching events:", error);
    throw new Error("Failed to connect to the musical grid. Please try again.");
  }
};
