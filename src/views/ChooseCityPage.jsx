"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Footer from '../components/Footer.jsx';

const DEFAULT_STATE = 'Arizona';
const DEFAULT_CITY = 'Phoenix';

export default function ChooseCityPage({ locationsData = {} }) {
  const router = useRouter();
  const [selectedState, setSelectedState] = useState(DEFAULT_STATE);
  const [selectedCity, setSelectedCity] = useState(DEFAULT_CITY);

  const states = useMemo(() => locationsData.usStates ?? [], []);

  const cityOptions = useMemo(() => {
    const stateCities = locationsData.cityStateMap?.[selectedState] ?? [];

    if (stateCities.length > 0) {
      return stateCities;
    }

    return (locationsData.allLocations?.['Popular US Cities'] ?? [])
      .map((location) => location.name)
      .filter(Boolean)
      .slice(0, 20);
  }, [selectedState]);

  useEffect(() => {
    if (!cityOptions.includes(selectedCity) && cityOptions.length > 0) {
      setSelectedCity(cityOptions[0]);
    }
  }, [cityOptions, selectedCity]);

  const handleContinue = () => {
    const params = new URLSearchParams({
      city: selectedCity,
      state: selectedState,
    });
    router.push(`/post-ad?${params.toString()}`);
  };

  return (
    <>
      <main className="flex flex-col items-center pt-[70px] pb-20 font-sans">
        <div className="w-full max-w-[440px] text-center px-5">
          <h1 className="text-[24px] font-bold mb-7 text-[var(--text-page)]">Choose Your City</h1>

          <p className="text-[16px] font-medium mb-8 text-[var(--text-page-dim)]">
            We are active in 248 locations <span role="img" aria-label="party popper">🎉</span>
          </p>

          <h3 className="text-[20px] font-bold mb-8 px-6 text-[var(--text-page)]">
            Select the nearest location to you
          </h3>

          <div className="text-left mb-5">
            <label className="block text-[13px] font-bold mb-2 ml-1 text-[var(--text-page-muted)]">State</label>
            <div className="relative">
              <select
                value={selectedState}
                onChange={(event) => setSelectedState(event.target.value)}
                className="w-full h-[46px] px-4 rounded-xl text-[15px] outline-none transition-colors appearance-none cursor-pointer border border-[var(--border-light)] bg-[var(--bg-page-subtle)] text-[var(--text-page-dim)] focus:border-[var(--color-orange)] focus:shadow-[0_0_0_1px_var(--color-orange)] focus:bg-[var(--bg-input)]"
              >
                {states.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center px-2 text-[var(--text-page)]">
                <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
              </div>
            </div>
          </div>

          <div className="text-left mb-8">
            <label className="block text-[13px] font-bold mb-2 ml-1 text-[var(--text-page-muted)]">City</label>
            <div className="relative">
              <select
                value={selectedCity}
                onChange={(event) => setSelectedCity(event.target.value)}
                className="w-full h-[46px] px-4 rounded-xl text-[15px] outline-none transition-colors appearance-none cursor-pointer border border-[var(--border-medium)] bg-[var(--bg-input)] text-[var(--text-page-dim)] focus:border-[var(--color-orange)] focus:shadow-[0_0_0_1px_var(--color-orange)]"
              >
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center px-2 text-[var(--text-page)]">
                <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
              </div>
            </div>
          </div>

          <button
            onClick={handleContinue}
            className="w-full h-[46px] text-[16px] font-bold rounded-lg transition-colors bg-[var(--color-orange)] text-[var(--text-header)] hover:bg-[var(--color-orange-hover)]"
          >
            Continue
          </button>
        </div>
      </main>
      <div className="w-[1140px] mx-auto max-[900px]:w-[calc(100%_-_20px)] max-[900px]:max-w-[760px] max-[900px]:overflow-x-hidden">
        <Footer />
      </div>
    </>
  );
}
