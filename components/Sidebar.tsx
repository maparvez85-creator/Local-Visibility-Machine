import React from 'react';
import type { FC } from 'react';

type View = 'profile' | 'strategy' | 'media' | 'research' | 'audio';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);
const LightbulbIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);
const PhotographIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);
const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);
const MicrophoneIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-14 0m7 6v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v2a3 3 0 01-3 3z" />
    </svg>
);


// FIX: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
const navItems: { view: View; label: string; icon: React.ReactElement }[] = [
    { view: 'profile', label: 'Business Profile', icon: <UserIcon /> },
    { view: 'strategy', label: 'Content Strategy', icon: <LightbulbIcon /> },
    { view: 'media', label: 'Media Generation', icon: <PhotographIcon /> },
    { view: 'research', label: 'Research & Analysis', icon: <SearchIcon /> },
    { view: 'audio', label: 'Audio Tools', icon: <MicrophoneIcon /> },
];

export const Sidebar: FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  return (
    <aside className="w-64 bg-base-200 p-4 flex flex-col">
      <h1 className="text-2xl font-bold text-brand-accent mb-8">Local Visibility Machine</h1>
      <nav className="flex flex-col space-y-2">
        {navItems.map(({ view, label, icon }) => (
          <button
            key={view}
            onClick={() => setCurrentView(view)}
            className={`flex items-center p-3 rounded-lg transition-colors duration-200 ${
              currentView === view
                ? 'bg-brand-secondary text-white'
                : 'text-text-secondary hover:bg-base-300 hover:text-text-primary'
            }`}
          >
            {icon}
            <span className="font-medium">{label}</span>
          </button>
        ))}
      </nav>
    </aside>
  );
};