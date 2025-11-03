import React, { useState, useEffect } from 'react';
import type { Trip, ItineraryDay, ItineraryEvent, FlightSuggestion, Flight } from '../types';
import { generateFlightSuggestions } from '../services/geminiService';
import { AIAssistant } from './AIAssistant';
import { CalendarDaysIcon, MapPinIcon, SparklesIcon, PaperAirplaneIcon, PlusCircleIcon, ArrowTopRightOnSquareIcon, XMarkIcon } from './Icons';

// Modal for adding a new meeting, defined within this component file for simplicity.
const AddMeetingModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (event: ItineraryEvent) => void;
    date: string;
}> = ({ isOpen, onClose, onSubmit, date }) => {
    const [time, setTime] = useState('');
    const [title, setTitle] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit({ time, title, location, description });
        // Reset form and close
        setTime(''); setTitle(''); setLocation(''); setDescription('');
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center p-4 z-50">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6 relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                    <XMarkIcon className="w-6 h-6" />
                </button>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Add Meeting on {new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                     {/* Form fields */}
                    <input type="time" value={time} onChange={e => setTime(e.target.value)} placeholder="Time" required className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md" />
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Meeting Title (e.g., Acme Corp)" required className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md" />
                    <input type="text" value={location} onChange={e => setLocation(e.target.value)} placeholder="Location / Address" required className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md" />
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" required className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md h-24"></textarea>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600">Cancel</button>
                        <button type="submit" className="px-4 py-2 rounded-lg text-white bg-sky-500 hover:bg-sky-600 font-semibold">Add Event</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


interface ItineraryPlannerProps {
  trip: Trip;
  onBack: () => void;
}

const EventItem: React.FC<{ event: ItineraryEvent }> = ({ event }) => (
    <div className="relative pl-8 py-4 group">
        <div className="absolute left-0 top-6 w-px h-full bg-slate-200 dark:bg-slate-700"></div>
        <div className="absolute left-[-5px] top-6 w-3 h-3 bg-white dark:bg-slate-800 border-2 border-sky-500 rounded-full"></div>
        <p className="text-sm font-semibold text-sky-600 dark:text-sky-400">{event.time}</p>
        <div className="flex justify-between items-start">
            <div>
                <h4 className="font-bold text-slate-800 dark:text-slate-100">{event.title}</h4>
                <div className="flex items-center text-sm text-slate-500 dark:text-slate-400 mt-1">
                    <MapPinIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span>{event.location}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{event.description}</p>
            </div>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`} target="_blank" rel="noopener noreferrer" className="ml-4 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-sky-600 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-200 text-xs font-semibold items-center gap-1 hidden sm:flex">
                Get Directions <ArrowTopRightOnSquareIcon className="w-3 h-3"/>
            </a>
        </div>
    </div>
);

const DaySection: React.FC<{ day: ItineraryDay; onAddMeeting: () => void; }> = ({ day, onAddMeeting }) => {
    // Treat date string as UTC to avoid timezone-related off-by-one errors
    const date = new Date(day.date + 'T00:00:00Z');

    return (
        <div className="mb-8">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                  <div className="bg-sky-100 dark:bg-sky-900/50 p-2 rounded-lg">
                      <CalendarDaysIcon className="w-6 h-6 text-sky-600 dark:text-sky-400" />
                  </div>
                  <div>
                      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">{date.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' })}</h3>
                      <p className="text-slate-500 dark:text-slate-400">{date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}</p>
                  </div>
                </div>
                <button onClick={onAddMeeting} className="flex items-center gap-2 text-sm font-semibold text-sky-600 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-200 transition-colors">
                    <PlusCircleIcon className="w-5 h-5"/>
                    <span className="hidden sm:inline">Add Meeting</span>
                </button>
            </div>
            <div>
                {day.events.length > 0 ? day.events.map((event, index) => <EventItem key={index} event={event} />) : <p className="text-slate-500 dark:text-slate-400 pl-8 py-2 italic">Click 'Add Meeting' to build your schedule for this day.</p>}
            </div>
        </div>
    );
}

const FlightCard: React.FC<{ flight: Flight }> = ({ flight }) => (
    <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
            <p className="font-bold text-slate-800 dark:text-slate-100">{flight.airline}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{flight.flightNumber}</p>
        </div>
        <div className="flex items-center justify-between text-sm">
            <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">{flight.departureTime}</p>
                <p className="text-slate-500 dark:text-slate-400">{flight.departureAirport}</p>
            </div>
            <div className="flex-1 text-center px-2">
                 <div className="w-full h-px bg-slate-300 dark:bg-slate-600 relative">
                     <PaperAirplaneIcon className="w-4 h-4 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-50 dark:bg-slate-700/50 px-1 text-slate-500"/>
                 </div>
                 <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{flight.duration}</p>
            </div>
            <div>
                <p className="font-semibold text-slate-700 dark:text-slate-200">{flight.arrivalTime}</p>
                <p className="text-slate-500 dark:text-slate-400 text-right">{flight.arrivalAirport}</p>
            </div>
        </div>
    </div>
);


export const ItineraryPlanner: React.FC<ItineraryPlannerProps> = ({ trip, onBack }) => {
  const [itinerary, setItinerary] = useState<ItineraryDay[]>([]);
  const [flights, setFlights] = useState<FlightSuggestion | null>(null);
  const [isLoadingFlights, setIsLoadingFlights] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);

  useEffect(() => {
    // 1. Create the initial empty itinerary structure synchronously.
    const createEmptyItinerary = (): ItineraryDay[] => {
      const days: ItineraryDay[] = [];
      const start = new Date(trip.startDate);
      const end = new Date(trip.endDate);

      // Use UTC dates to avoid timezone issues.
      let currentDate = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
      const lastDate = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate()));

      while (currentDate <= lastDate) {
        days.push({
          date: currentDate.toISOString().split('T')[0], // YYYY-MM-DD
          events: [],
        });
        currentDate.setUTCDate(currentDate.getUTCDate() + 1);
      }
      return days;
    };
    
    setItinerary(createEmptyItinerary());

    // 2. Fetch flight suggestions asynchronously.
    const fetchFlights = async () => {
      setIsLoadingFlights(true);
      setError(null);
      try {
        const flightsResult = await generateFlightSuggestions(trip.departure, trip.destination, trip.startDate, trip.endDate);
        setFlights(flightsResult);
      } catch (e) {
        const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred while fetching flights.';
        setError(errorMessage);
        console.error(errorMessage);
      } finally {
        setIsLoadingFlights(false);
      }
    };
    
    fetchFlights();

  }, [trip]);
  
  const handleOpenModal = (dayIndex: number) => {
    setSelectedDayIndex(dayIndex);
    setIsModalOpen(true);
  };

  const handleAddMeeting = (newEvent: ItineraryEvent) => {
    if(selectedDayIndex === null) return;
    setItinerary(currentItinerary => {
        const newItinerary = [...currentItinerary];
        const dayToUpdate = { ...newItinerary[selectedDayIndex] };
        dayToUpdate.events = [...dayToUpdate.events, newEvent];
        // Keep events sorted by time for chronological order
        dayToUpdate.events.sort((a, b) => a.time.localeCompare(b.time));
        newItinerary[selectedDayIndex] = dayToUpdate;
        return newItinerary;
    });
  };

  return (
    <>
    <AddMeetingModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddMeeting}
        date={selectedDayIndex !== null && itinerary[selectedDayIndex] ? itinerary[selectedDayIndex].date : ''}
    />
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <button onClick={onBack} className="mb-6 text-sm font-medium text-sky-600 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-200">
          &larr; Plan a new trip
        </button>
        <div className="text-center mb-8">
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Your Trip to {trip.destination}</h1>
            <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">{trip.purpose}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 h-full">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">Itinerary</h2>
              {itinerary.map((day, index) => (
                <DaySection key={index} day={day} onAddMeeting={() => handleOpenModal(index)} />
              ))}
            </div>
          </div>
          <div className="lg:col-span-2 space-y-8">
             <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">Flight Suggestions</h3>
                {isLoadingFlights && (
                  <div className="flex flex-col items-center justify-center h-48">
                      <SparklesIcon className="w-12 h-12 text-sky-500 animate-pulse" />
                      <p className="mt-4 text-slate-500 dark:text-slate-400">Finding best flights...</p>
                  </div>
                )}
                {error && (
                  <div className="text-center text-red-500 bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
                      <p><strong>Could not load flights.</strong></p>
                      <p className="text-sm">{error}</p>
                  </div>
                )}
                {!isLoadingFlights && !error && flights && (
                  <>
                    <div>
                        <h4 className="font-semibold text-slate-600 dark:text-slate-300 mb-2">Departure Flights</h4>
                        <div className="space-y-3">
                            {flights.departureFlights.map((f, i) => <FlightCard key={i} flight={f}/>)}
                        </div>
                    </div>
                    <div className="mt-6">
                        <h4 className="font-semibold text-slate-600 dark:text-slate-300 mb-2">Return Flights</h4>
                        <div className="space-y-3">
                           {flights.returnFlights.map((f, i) => <FlightCard key={i} flight={f}/>)}
                        </div>
                    </div>
                  </>
                )}
             </div>
            <AIAssistant />
          </div>
        </div>
      </div>
    </div>
    </>
  );
};