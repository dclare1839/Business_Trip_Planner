// components/ItineraryPlanner.tsx
import React, { useState, useEffect, useCallback } from 'react';
import type { Trip, ItineraryDay, ItineraryEvent, Flight, Place } from '../types';
import { findPlaces } from '../services/geminiService';
import { AIAssistant } from './AIAssistant';
import { 
    ArrowLeftIcon, CalendarDaysIcon, MapPinIcon, BriefcaseIcon, 
    PaperAirplaneIcon, XMarkIcon, PlusCircleIcon,
    ArrowTopRightOnSquareIcon, PencilIcon, ClipboardDocumentIcon
} from './Icons';
import { useGeolocation } from '../hooks/useGeolocation';

const DisplayFlight: React.FC<{ flight: Flight, onEdit: () => void }> = ({ flight, onEdit }) => (
    <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 relative group">
        <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{flight.airline} <span className="text-slate-500 dark:text-slate-400 font-normal">{flight.flightNumber}</span></p>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{flight.duration}</p>
        </div>
        <div className="flex items-center justify-between">
            <div className="text-left">
                <p className="text-lg font-bold text-slate-900 dark:text-white">{flight.departureTime}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{flight.departureAirport}</p>
            </div>
            <div className="flex-1 px-4">
                <div className="w-full h-px bg-slate-300 dark:bg-slate-600 relative">
                    <PaperAirplaneIcon className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-50 dark:bg-slate-800/50 px-1" />
                </div>
            </div>
            <div className="text-right">
                <p className="text-lg font-bold text-slate-900 dark:text-white">{flight.arrivalTime}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{flight.arrivalAirport}</p>
            </div>
        </div>
         <button onClick={onEdit} className="absolute top-2 right-2 p-1.5 bg-white/50 dark:bg-slate-900/50 rounded-full text-slate-500 hover:text-slate-800 dark:hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
            <PencilIcon className="w-4 h-4" />
        </button>
    </div>
);


const FlightModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onSave: (flight: Flight) => void;
    flightType: 'departure' | 'return';
    initialData: Flight | null;
}> = ({ isOpen, onClose, onSave, flightType, initialData }) => {
    const [flight, setFlight] = useState<Flight>(initialData || {
        airline: '', flightNumber: '', departureAirport: '', arrivalAirport: '',
        departureTime: '08:00', arrivalTime: '11:00', duration: '3h 0m'
    });

    useEffect(() => {
        setFlight(initialData || {
            airline: '', flightNumber: '', departureAirport: '', arrivalAirport: '',
            departureTime: '08:00', arrivalTime: '11:00', duration: '3h 0m'
        });
    }, [initialData]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFlight(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(flight);
        onClose();
    };

    const title = `${initialData ? 'Edit' : 'Add'} ${flightType === 'departure' ? 'Departure' : 'Return'} Flight`;

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg w-full max-w-lg">
                <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <input name="airline" value={flight.airline} onChange={handleChange} placeholder="Airline" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                        <input name="flightNumber" value={flight.flightNumber} onChange={handleChange} placeholder="Flight Number" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <input name="departureAirport" value={flight.departureAirport} onChange={handleChange} placeholder="Departure Airport (e.g., SFO)" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                        <input name="arrivalAirport" value={flight.arrivalAirport} onChange={handleChange} placeholder="Arrival Airport (e.g., JFK)" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                    </div>
                     <div className="grid grid-cols-3 gap-4">
                        <input name="departureTime" value={flight.departureTime} onChange={handleChange} type="time" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                        <input name="arrivalTime" value={flight.arrivalTime} onChange={handleChange} type="time" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                        <input name="duration" value={flight.duration} onChange={handleChange} placeholder="Duration" required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg" />
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg">Save Flight</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


const AddMeetingModal: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    onAddEvent: (event: ItineraryEvent) => void;
    dayDate: string;
    trip: Trip;
    userLocation: { latitude: number | null, longitude: number | null };
    prefilledLocation?: Place | null;
}> = ({ isOpen, onClose, onAddEvent, dayDate, trip, userLocation, prefilledLocation }) => {
    const [time, setTime] = useState('09:00');
    const [title, setTitle] = useState('');
    const [location, setLocation] = useState('');
    const [description, setDescription] = useState('');
    const [searchResults, setSearchResults] = useState<Place[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        if (prefilledLocation) {
            setLocation(prefilledLocation.title);
            setTitle(`Visit ${prefilledLocation.title}`);
        }
    }, [prefilledLocation]);

    const handleSearch = useCallback(async (query: string) => {
        if (query.length < 3) {
            setSearchResults([]);
            return;
        }
        setIsSearching(true);
        const results = await findPlaces(query, trip, userLocation);
        setSearchResults(results);
        setIsSearching(false);
    }, [trip, userLocation]);

    useEffect(() => {
        const debounceTimeout = setTimeout(() => {
            handleSearch(location);
        }, 500);
        return () => clearTimeout(debounceTimeout);
    }, [location, handleSearch]);


    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAddEvent({ time, title, location, description });
        onClose();
        setTime('09:00');
        setTitle('');
        setLocation('');
        setDescription('');
        setSearchResults([]);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" aria-modal="true">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg w-full max-w-lg">
                <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Add Meeting to {new Date(dayDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><XMarkIcon className="w-6 h-6" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                     {/* Form fields */}
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                        <input type="text" id="title" value={title} onChange={e => setTitle(e.target.value)} required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"/>
                    </div>
                     <div className="relative">
                        <label htmlFor="location" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location</label>
                        <input type="text" id="location" value={location} onChange={e => setLocation(e.target.value)} required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"/>
                        { (isSearching || searchResults.length > 0) && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                                {isSearching ? <div className="p-2 text-sm text-slate-500">Searching...</div> : 
                                    searchResults.map(place => (
                                        <button key={place.uri} type="button" onClick={() => { setLocation(place.title); setSearchResults([]); }} className="block w-full text-left p-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-600">
                                            {place.title}
                                        </button>
                                    ))
                                }
                            </div>
                        )}
                    </div>
                    <div>
                        <label htmlFor="time" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time</label>
                        <input type="time" id="time" value={time} onChange={e => setTime(e.target.value)} required className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"/>
                    </div>
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                        <textarea id="description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="w-full p-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg"></textarea>
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="submit" className="bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg">Add to Itinerary</button>
                    </div>
                </form>
            </div>
        </div>
    );
}


export const ItineraryPlanner: React.FC<{ trip: Trip; onBack: () => void; }> = ({ trip, onBack }) => {
    const [itinerary, setItinerary] = useState<ItineraryDay[]>([]);
    const [departureFlight, setDepartureFlight] = useState<Flight | null>(null);
    const [returnFlight, setReturnFlight] = useState<Flight | null>(null);
    const [notes, setNotes] = useState<string>('');
    
    const userLocation = useGeolocation();
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [dayToAddTo, setDayToAddTo] = useState<string | null>(null);
    const [prefilledLocation, setPrefilledLocation] = useState<Place | null>(null);

    const [flightToEdit, setFlightToEdit] = useState<{type: 'departure' | 'return', flight: Flight | null} | null>(null);

    const initializeItinerary = useCallback(() => {
        const start = new Date(trip.startDate + 'T00:00:00');
        const end = new Date(trip.endDate + 'T00:00:00');
        const days: ItineraryDay[] = [];
        // Loop through the dates, ensuring we handle timezone offsets correctly.
        for (let dt = new Date(start); dt <= end; dt.setDate(dt.getDate() + 1)) {
            // Manually format the date to 'YYYY-MM-DD' to avoid timezone shifts from toISOString()
            const year = dt.getFullYear();
            const month = String(dt.getMonth() + 1).padStart(2, '0');
            const day = String(dt.getDate()).padStart(2, '0');
            const dateString = `${year}-${month}-${day}`;
            
            days.push({
                date: dateString,
                events: []
            });
        }
        setItinerary(days);
    }, [trip.startDate, trip.endDate]);

    useEffect(() => {
        initializeItinerary();
    }, [initializeItinerary]);
    
    const handleAddEvent = (dayDate: string, newEvent: ItineraryEvent) => {
        setItinerary(prev => prev.map(day => 
            day.date === dayDate 
                ? { ...day, events: [...day.events, newEvent].sort((a,b) => a.time.localeCompare(b.time)) }
                : day
        ));
    };
    
    const handleAddPlaceFromAssistant = (place: Place) => {
        setPrefilledLocation(place);
        const firstDay = itinerary[0]?.date;
        if(firstDay){
            setDayToAddTo(firstDay);
            setIsModalOpen(true);
        }
    }

    const handleSaveFlight = (flight: Flight) => {
        if (flightToEdit?.type === 'departure') {
            setDepartureFlight(flight);
        } else if (flightToEdit?.type === 'return') {
            setReturnFlight(flight);
        }
    };
    
    const formatDate = (dateString: string) => new Date(dateString + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedFullStartDate = new Date(trip.startDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
    const formattedEndDate = new Date(trip.endDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
    const formattedShortStartDate = new Date(trip.startDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    const formattedShortEndDate = new Date(trip.endDate + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    
    return (
        <div className="bg-slate-100 dark:bg-slate-950 min-h-screen">
            <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-10 p-4 border-b border-slate-200 dark:border-slate-800">
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <button onClick={onBack} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"><ArrowLeftIcon className="w-5 h-5"/> <span className="font-medium">New Trip</span></button>
                    <h1 className="text-xl font-bold text-slate-900 dark:text-white">Your Trip Plan</h1>
                </div>
            </header>

            <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    {/* Trip Summary */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 mb-8">
                        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{trip.destination}</h2>
                        <p className="text-slate-500 dark:text-slate-400 mb-4">Business trip from {trip.departure}</p>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600 dark:text-slate-300">
                            <div className="flex items-center gap-2"><CalendarDaysIcon className="w-4 h-4 text-slate-400" /><span>{formattedFullStartDate} to {formattedEndDate}</span></div>
                            <div className="flex items-center gap-2"><BriefcaseIcon className="w-4 h-4 text-slate-400" /><span>{trip.purpose}</span></div>
                        </div>
                    </div>
                    
                    {/* Flight Schedule */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 mb-8">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Flight Schedule</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 className="font-semibold mb-2 text-slate-800 dark:text-slate-200">Departure: {formattedShortStartDate}</h4>
                                {departureFlight ? (
                                    <DisplayFlight flight={departureFlight} onEdit={() => setFlightToEdit({type: 'departure', flight: departureFlight})} />
                                ) : (
                                    <button onClick={() => setFlightToEdit({type: 'departure', flight: null})} className="w-full h-full flex items-center justify-center gap-2 p-4 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:border-sky-500 hover:text-sky-500 transition">
                                        <PlusCircleIcon className="w-5 h-5" /> Add Departure Flight
                                    </button>
                                )}
                            </div>
                             <div>
                                <h4 className="font-semibold mb-2 text-slate-800 dark:text-slate-200">Return: {formattedShortEndDate}</h4>
                                {returnFlight ? (
                                    <DisplayFlight flight={returnFlight} onEdit={() => setFlightToEdit({type: 'return', flight: returnFlight})} />
                                ) : (
                                    <button onClick={() => setFlightToEdit({type: 'return', flight: null})} className="w-full h-full flex items-center justify-center gap-2 p-4 rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:border-sky-500 hover:text-sky-500 transition">
                                        <PlusCircleIcon className="w-5 h-5" /> Add Return Flight
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Itinerary */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
                         <div className="space-y-8">
                            {itinerary.map((day, dayIndex) => (
                                <div key={dayIndex}>
                                    <div className="flex justify-between items-center mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
                                        <h3 className="text-xl font-bold text-slate-900 dark:text-white">{formatDate(day.date)}</h3>
                                        <button onClick={() => {setDayToAddTo(day.date); setIsModalOpen(true); setPrefilledLocation(null);}} className="flex items-center gap-1.5 text-sm text-sky-500 hover:text-sky-600 font-semibold"><PlusCircleIcon className="w-5 h-5"/> Add Meeting</button>
                                    </div>
                                    <div className="space-y-6">
                                        {day.events.length > 0 ? day.events.map((event, eventIndex) => (
                                            <div key={eventIndex} className="flex gap-4">
                                                <div className="w-20 text-right flex-shrink-0"><p className="font-bold text-sky-500 dark:text-sky-400">{event.time}</p></div>
                                                <div className="flex-1 border-l-2 border-slate-200 dark:border-slate-700 pl-4 relative">
                                                    <div className="absolute -left-[9px] top-1 w-4 h-4 bg-white dark:bg-slate-800 border-2 border-sky-500 rounded-full"></div>
                                                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">{event.title}</h4>
                                                    {event.location && (<div className="flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 mt-1">
                                                        <div className="flex items-center gap-1.5"><MapPinIcon className="w-4 h-4" /><span>{event.location}</span></div>
                                                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline">Get Directions <ArrowTopRightOnSquareIcon className="w-3 h-3"/></a>
                                                    </div>)}
                                                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{event.description}</p>
                                                </div>
                                            </div>
                                        )) : <p className="text-slate-500 dark:text-slate-400 text-sm pl-24">No meetings scheduled for this day.</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                     {/* Notes */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6 mt-8">
                        <div className="flex items-center gap-3 mb-4">
                             <ClipboardDocumentIcon className="w-6 h-6 text-slate-400" />
                            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Trip Notes</h3>
                        </div>
                       <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            rows={5}
                            className="w-full p-3 bg-slate-50 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-700 rounded-lg focus:ring-sky-500 focus:border-sky-500 transition"
                            placeholder="Add important info like hotel confirmation #, contact details, etc."
                        />
                    </div>
                </div>

                <aside className="lg:col-span-1 lg:sticky lg:top-24 h-[calc(100vh-8rem)]">
                    <AIAssistant trip={trip} userLocation={userLocation} onAddPlace={handleAddPlaceFromAssistant} />
                </aside>
            </main>
            {dayToAddTo && <AddMeetingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onAddEvent={(e) => handleAddEvent(dayToAddTo, e)} dayDate={dayToAddTo} trip={trip} userLocation={userLocation} prefilledLocation={prefilledLocation} />}
            {flightToEdit && <FlightModal isOpen={!!flightToEdit} onClose={() => setFlightToEdit(null)} onSave={handleSaveFlight} flightType={flightToEdit.type} initialData={flightToEdit.flight} />}
        </div>
    );
};