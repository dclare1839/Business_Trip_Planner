export interface Trip {
  departure: string;
  destination: string;
  startDate: string;
  endDate: string;
  purpose: string;
}

export interface ItineraryEvent {
  time: string;
  title: string;
  location: string;
  description: string;
  lat?: number;
  lng?: number;
}

export interface ItineraryDay {
  date: string;
  events: ItineraryEvent[];
}

export interface Place {
  uri: string;
  title: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  places?: Place[];
}

export interface Flight {
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
}

export interface FlightSuggestion {
  departureFlights: Flight[];
  returnFlights: Flight[];
}
