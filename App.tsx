
import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { BusinessProfileForm } from './components/BusinessProfileForm';
import { ContentStrategy } from './components/ContentStrategy';
import { MediaGeneration } from './components/MediaGeneration';
import { ResearchAndAnalysis } from './components/ResearchAndAnalysis';
import { AudioTools } from './components/AudioTools';
import type { BusinessProfile } from './types';

type View = 'profile' | 'strategy' | 'media' | 'research' | 'audio';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('profile');
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  const renderView = () => {
    if (!profile && currentView !== 'profile') {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <h2 className="text-2xl font-bold mb-4 text-text-primary">Welcome to the Local Visibility Machine</h2>
            <p className="text-lg text-text-secondary mb-6">Please complete your business profile first to unlock the AI-powered tools.</p>
            <BusinessProfileForm onProfileUpdate={setProfile} />
        </div>
      );
    }

    switch (currentView) {
      case 'profile':
        return <BusinessProfileForm onProfileUpdate={setProfile} initialProfile={profile} />;
      case 'strategy':
        return <ContentStrategy profile={profile!} />;
      case 'media':
        return <MediaGeneration profile={profile!} />;
      case 'research':
        return <ResearchAndAnalysis profile={profile!} />;
      case 'audio':
        return <AudioTools profile={profile!} />;
      default:
        return <BusinessProfileForm onProfileUpdate={setProfile} />;
    }
  };

  return (
    <div className="flex h-screen bg-base-100 text-text-primary font-sans">
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
