import React, { useState } from 'react';
import type { Trip } from '../types';
import { CalendarDaysIcon, MapPinIcon, BriefcaseIcon, SparklesIcon } from './Icons';

interface TripSetupProps {
  onTripSubmit: (trip: Trip) => void;
}

const InputField: React.FC<{ id: string, label: string, type: string, value: string, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, icon: React.ReactNode, placeholder: string }> = ({ id, label, type, value, onChange, icon, placeholder }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">{label}</label>
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {icon}
            </div>
            <input
                type={type}
                id={id}
                name={id}
                value={value}
                onChange={onChange}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-900 dark:text-slate-100 focus:ring-sky-500 focus:border-sky-500 transition"
                placeholder={placeholder}
                required
            />
        </div>
    </div>
);


export const TripSetup: React.FC<TripSetupProps> = ({ onTripSubmit }) => {
  const [departure, setDeparture] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [purpose, setPurpose] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (new Date(startDate) > new Date(endDate)) {
        alert("End date must be after start date.");
        return;
    }
    onTripSubmit({ departure, destination, startDate, endDate, purpose });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
            <SparklesIcon className="w-12 h-12 text-sky-500 mx-auto mb-4"/>
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Gemini Trip Planner</h1>
            <p className="mt-2 text-slate-500 dark:text-slate-400">Let's plan your next business trip with the power of AI.</p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField 
                    id="departure"
                    label="Departure"
                    type="text"
                    value={departure}
                    onChange={(e) => setDeparture(e.target.value)}
                    icon={<MapPinIcon className="w-5 h-5 text-slate-400"/>}
                    placeholder="e.g., New York"
                />
                <InputField 
                    id="destination"
                    label="Destination"
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    icon={<MapPinIcon className="w-5 h-5 text-slate-400"/>}
                    placeholder="e.g., San Francisco"
                />
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField 
                    id="startDate"
                    label="Start Date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    icon={<CalendarDaysIcon className="w-5 h-5 text-slate-400"/>}
                    placeholder=""
                />
                <InputField 
                    id="endDate"
                    label="End Date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    icon={<CalendarDaysIcon className="w-5 h-5 text-slate-400"/>}
                    placeholder=""
                />
            </div>
            <InputField 
                id="purpose"
                label="Purpose of Trip"
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                icon={<BriefcaseIcon className="w-5 h-5 text-slate-400"/>}
                placeholder="e.g., Attending a tech conference"
            />

            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-lg transition duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500"
            >
              <SparklesIcon className="w-5 h-5" />
              Generate Itinerary
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
