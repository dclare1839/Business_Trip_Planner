// services/geminiService.ts
import { GoogleGenAI } from "@google/genai";
import type { Trip, ChatMessage, Place } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getAiAssistantResponse = async (
    messages: ChatMessage[],
    trip: Trip,
    userLocation: { latitude: number | null, longitude: number | null }
): Promise<{ text: string, places?: Place[] }> => {
    const chatHistory = messages.map(m => `${m.role}: ${m.text}`).join('\n');
    const lastUserMessage = messages[messages.length - 1].text;

    const prompt = `
        You are an AI travel assistant helping with a business trip to ${trip.destination}.
        The user is currently planning their schedule.
        Based on their question: "${lastUserMessage}", provide a helpful and concise response.
        Use your knowledge and Google Maps grounding to suggest relevant places like restaurants, meeting spots, or points of interest near potential event locations.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                ...(userLocation.latitude && userLocation.longitude && {
                    toolConfig: {
                        retrievalConfig: {
                            latLng: {
                                latitude: userLocation.latitude,
                                longitude: userLocation.longitude,
                            }
                        }
                    }
                })
            }
        });

        const text = response.text;
        
        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        const places: Place[] = [];
        if (groundingMetadata?.groundingChunks) {
            for (const chunk of groundingMetadata.groundingChunks) {
                if (chunk.maps) {
                    places.push({
                        uri: chunk.maps.uri,
                        title: chunk.maps.title
                    });
                }
            }
        }
        
        return { text, places: places.length > 0 ? places : undefined };

    } catch (error) {
        console.error("Error getting AI assistant response:", error);
        throw new Error("I'm sorry, I couldn't process that request. Please try again.");
    }
};

export const findPlaces = async (
    query: string,
    trip: Trip,
    userLocation: { latitude: number | null, longitude: number | null }
): Promise<Place[]> => {
    const prompt = `Find places matching the query "${query}" in or near ${trip.destination}.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                tools: [{ googleMaps: {} }],
                ...(userLocation.latitude && userLocation.longitude && {
                    toolConfig: {
                        retrievalConfig: {
                            latLng: {
                                latitude: userLocation.latitude,
                                longitude: userLocation.longitude,
                            }
                        }
                    }
                })
            }
        });
        
        const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
        const places: Place[] = [];
        if (groundingMetadata?.groundingChunks) {
            for (const chunk of groundingMetadata.groundingChunks) {
                if (chunk.maps) {
                    places.push({
                        uri: chunk.maps.uri,
                        title: chunk.maps.title
                    });
                }
            }
        }
        return places;
    } catch (error) {
        console.error("Error finding places:", error);
        return [];
    }
}
