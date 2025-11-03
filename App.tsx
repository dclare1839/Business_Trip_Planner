
import React, { useState } from 'react';
import { TripSetup } from './components/TripSetup';
import { ItineraryPlanner } from './components/ItineraryPlanner';
import type { Trip } from './types';

const App: React.FC = () => {
  const [trip, setTrip] = useState<Trip | null>(null);

  const handleTripSubmit = (newTrip: Trip) => {
    setTrip(newTrip);
  };

  const handleReset = () => {
    setTrip(null);
  }

  return (
    <main>
      {trip ? (
        <ItineraryPlanner trip={trip} onBack={handleReset} />
      ) : (
        <TripSetup onTripSubmit={handleTripSubmit} />
      )}
    </main>
  );
};

export default App;
