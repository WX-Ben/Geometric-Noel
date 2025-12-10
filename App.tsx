import React, { useState, useCallback } from 'react';
import Scene from './components/Scene';
import UI from './components/UI';
import Intro from './components/Intro';
import { AppState } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SCATTERED);
  const [showIntro, setShowIntro] = useState(true);

  const toggleState = useCallback(() => {
    setAppState((prev) => 
      prev === AppState.SCATTERED ? AppState.TREE_SHAPE : AppState.SCATTERED
    );
  }, []);

  const handleDismissIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleBackToHome = useCallback(() => {
    setShowIntro(true);
    // Optionally reset tree state if desired, but user said "back to frosted state".
    // Keeping tree state as is allows for cool effect of seeing the tree blurred.
    setAppState(AppState.SCATTERED); 
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden select-none">
      {/* Intro Overlay */}
      <Intro visible={showIntro} onDismiss={handleDismissIntro} />

      {/* Main UI - Only rendered when Intro is NOT visible (faded out) to restart animations */}
      {!showIntro && (
        <UI state={appState} onBackToHome={handleBackToHome} />
      )}

      {/* 3D Scene Background */}
      <div className="absolute inset-0 z-0">
        <Scene appState={appState} toggleState={toggleState} />
      </div>
    </div>
  );
};

export default App;