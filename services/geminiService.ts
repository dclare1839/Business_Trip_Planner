import { GoogleGenAI, Type } from "@google/genai";
import type { ItineraryDay, FlightSuggestion } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const itinerarySchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      date: {
        type: Type.STRING,
        description: "The date for this day of the itinerary, in YYYY-MM-DD format."
      },
      events: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time: {
              type: Type.STRING,
              description: "The time of the event, e.g., '09:00 AM'."
            },
            title: {
              type: Type.STRING,
              description: "A short title for the event."
            },
            location: {
              type: Type.STRING,
              description: "The name and address of the event location."
            },
            description: {
              type: Type.STRING,
              description: "A brief description of the event."
            }
          },
          required: ["time", "title", "location", "description"]
        }
      }
    },
    required: ["date", "events"]
  }
};

const flightSuggestionSchema = {
  type: Type.OBJECT,
  properties: {
    departureFlights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          airline: { type: Type.STRING },
          flightNumber: { type: Type.STRING },
          departureAirport: { type: Type.STRING },
          arrivalAirport: { type: Type.STRING },
          departureTime: { type: Type.STRING },
          arrivalTime: { type: Type.STRING },
          duration: { type: Type.STRING },
        },
        required: ["airline", "flightNumber", "departureAirport", "arrivalAirport", "departureTime", "arrivalTime", "duration"]
      }
    },
    returnFlights: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          airline: { type: Type.STRING },
          flightNumber: { type: Type.STRING },
          departureAirport: { type: Type.STRING },
          arrivalAirport: { type: Type.STRING },
          departureTime: { type: Type.STRING },
          arrivalTime: { type: Type.STRING },
          duration: { type: Type.STRING },
        },
        required: ["airline", "flightNumber", "departureAirport", "arrivalAirport", "departureTime", "arrivalTime", "duration"]
      }
    }
  },
  required: ["departureFlights", "returnFlights"]
};

const parseJsonResponse = <T>(jsonText: string): T => {
    // Sometimes the model might wrap the JSON in markdown, so we strip it.
    const cleanJsonText = jsonText.trim().replace(/^```json\n?/, '').replace(/```$/, '');
    return JSON.parse(cleanJsonText) as T;
}

export const generateItinerary = async (destination: string, duration: number, purpose: string): Promise<ItineraryDay[]> => {
  try {
    const prompt = `You are an expert business trip planner. Create a detailed, logical itinerary for a ${duration}-day business trip to ${destination}. The purpose of the trip is: "${purpose}". Make sure the events are realistically scheduled.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: itinerarySchema,
      },
    });
    
    return parseJsonResponse<ItineraryDay[]>(response.text);
  } catch (error) {
    console.error("Error generating itinerary:", error);
    throw new Error("Failed to generate itinerary. Please try again.");
  }
};

export const generateFlightSuggestions = async (departure: string, destination: string, startDate: string, endDate: string): Promise<FlightSuggestion> => {
    try {
        const prompt = `Provide 3 realistic flight suggestions for a business trip from ${departure} to ${destination}, departing on ${startDate} and returning on ${endDate}.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: flightSuggestionSchema,
            },
        });
        
        return parseJsonResponse<FlightSuggestion>(response.text);
    } catch (error) {
        console.error("Error generating flight suggestions:", error);
        throw new Error("Failed to generate flight suggestions.");
    }
};


export const findPlaces = async (query: string, location?: { latitude: number; longitude: number; }) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Find places related to this query: "${query}". Provide a helpful summary.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: location ? {
          retrievalConfig: {
            latLng: {
              latitude: location.latitude,
              longitude: location.longitude,
            }
          }
        } : undefined
      },
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    const places = groundingChunks
      ?.map((chunk) => chunk.maps ? ({ uri: chunk.maps.uri, title: chunk.maps.title }) : null)
      .filter((place): place is { uri: string; title: string } => place !== null);

    return { text, places };

  } catch (error) {
    console.error("Error finding places:", error);
    throw new Error("Failed to find places. Please check your query and try again.");
  }
};
