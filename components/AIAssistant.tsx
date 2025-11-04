// components/AIAssistant.tsx
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Trip, Place } from '../types';
import { getAiAssistantResponse } from '../services/geminiService';
import { PaperAirplaneIcon, UserIcon, SparklesIcon, MapPinIcon, PlusIcon } from './Icons';

interface AIAssistantProps {
    trip: Trip;
    userLocation: { latitude: number | null, longitude: number | null };
    onAddPlace: (place: Place) => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ trip, userLocation, onAddPlace }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { role: 'model', text: `Hello! I'm your AI assistant for your trip to ${trip.destination}. How can I help you find places or plan your time?` }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [messages]);

    const handleSend = async () => {
        if (input.trim() === '' || isLoading) return;

        const newUserMessage: ChatMessage = { role: 'user', text: input };
        const updatedMessages = [...messages, newUserMessage];
        setMessages(updatedMessages);
        setInput('');
        setIsLoading(true);

        try {
            const response = await getAiAssistantResponse(updatedMessages, trip, userLocation);
            const newModelMessage: ChatMessage = { role: 'model', text: response.text, places: response.places };
            setMessages(prevMessages => [...prevMessages, newModelMessage]);
        } catch (error) {
            const errorMessage: ChatMessage = { role: 'model', text: "Sorry, I encountered an error. Please try again." };
            setMessages(prevMessages => [...prevMessages, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };
    
    return (
        <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-800/50 rounded-2xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-700">
            <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">AI Location Finder</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">e.g., "Find coffee shops near the conference center"</p>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && (
                            <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center flex-shrink-0">
                                <SparklesIcon className="w-5 h-5 text-white" />
                            </div>
                        )}
                        <div className={`max-w-lg p-3 rounded-2xl ${msg.role === 'user' ? 'bg-sky-500 text-white rounded-br-none' : 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
                            <p className="text-sm" dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br />') }}></p>
                            {msg.places && msg.places.length > 0 && (
                                <div className="mt-3 border-t border-slate-200 dark:border-slate-600 pt-3 space-y-2">
                                    <h4 className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Suggested Places</h4>
                                    {msg.places.map((place, i) => (
                                        <div key={i} className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors group">
                                            <a href={place.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 truncate">
                                                <MapPinIcon className="w-4 h-4 text-sky-500 flex-shrink-0" />
                                                <span className="text-sm font-medium text-sky-600 dark:text-sky-400 truncate">{place.title}</span>
                                            </a>
                                            <button 
                                                onClick={() => onAddPlace(place)}
                                                className="opacity-0 group-hover:opacity-100 transition-opacity bg-sky-100 dark:bg-sky-800/50 text-sky-600 dark:text-sky-300 rounded-full p-1 hover:bg-sky-200 dark:hover:bg-sky-700"
                                                aria-label={`Add ${place.title} to itinerary`}
                                            >
                                                <PlusIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                         {msg.role === 'user' && (
                            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center flex-shrink-0">
                                <UserIcon className="w-5 h-5 text-slate-600 dark:text-slate-300" />
                            </div>
                        )}
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex items-start gap-3">
                         <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center flex-shrink-0">
                            <SparklesIcon className="w-5 h-5 text-white" />
                        </div>
                        <div className="max-w-lg p-3 rounded-2xl bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-75"></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-pulse delay-150"></div>
                            </div>
                        </div>
                    </div>
                 )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-slate-200 dark:border-slate-700">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask a question..."
                        className="w-full pl-4 pr-12 py-3 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full text-slate-900 dark:text-slate-100 focus:ring-sky-500 focus:border-sky-500 transition"
                        disabled={isLoading}
                    />
                    <button onClick={handleSend} disabled={isLoading || !input.trim()} className="absolute inset-y-0 right-0 flex items-center justify-center w-12 text-sky-500 hover:text-sky-600 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors">
                        <PaperAirplaneIcon className="w-6 h-6" />
                    </button>
                </div>
            </div>
        </div>
    );
};