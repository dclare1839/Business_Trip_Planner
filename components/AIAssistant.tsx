
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, Place } from '../types';
import { findPlaces } from '../services/geminiService';
import { useGeolocation } from '../hooks/useGeolocation';
import { SendIcon, SparklesIcon, MapPinIcon } from './Icons';

export const AIAssistant: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const location = useGeolocation();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await findPlaces(input, location.latitude && location.longitude ? { latitude: location.latitude, longitude: location.longitude } : undefined);
      const modelMessage: ChatMessage = { role: 'model', text: result.text, places: result.places };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = { role: 'model', text: 'Sorry, I encountered an error. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const PlaceLink: React.FC<{ place: Place }> = ({ place }) => (
    <a
      href={place.uri}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-sky-100 text-sky-800 rounded-full px-3 py-1 text-sm font-medium hover:bg-sky-200 transition-colors"
    >
      <MapPinIcon className="w-4 h-4" />
      <span>{place.title}</span>
    </a>
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg flex flex-col h-[calc(100vh-200px)] lg:h-full max-h-[800px]">
      <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
        <SparklesIcon className="w-6 h-6 text-sky-500" />
        <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-100">AI Location Finder</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-sky-500 text-white rounded-br-none' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
              <p className="text-sm">{msg.text}</p>
              {msg.places && msg.places.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {msg.places.map((place, i) => <PlaceLink key={i} place={place} />)}
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="max-w-md p-3 rounded-2xl bg-slate-100 dark:bg-slate-700">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-sky-500 rounded-full animate-pulse"></div>
                        <div className="w-2 h-2 bg-sky-500 rounded-full animate-pulse delay-75"></div>
                        <div className="w-2 h-2 bg-sky-500 rounded-full animate-pulse delay-150"></div>
                    </div>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 dark:border-slate-700">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., 'Coffee shops near my first meeting'"
            className="w-full pl-4 pr-12 py-3 bg-slate-100 dark:bg-slate-700 rounded-full text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-shadow"
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading} className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 bg-sky-500 text-white rounded-full hover:bg-sky-600 disabled:bg-slate-400 disabled:cursor-not-allowed transition-colors">
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};
