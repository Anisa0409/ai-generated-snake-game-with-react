/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  return (
    <div className="min-h-screen bg-black text-cyan-400 flex flex-col items-center justify-center p-4 font-vt323 overflow-hidden relative screen-tear">
      <div className="static-noise"></div>
      <div className="scanlines"></div>
      
      <header className="mb-8 text-center mt-8 z-10 w-full max-w-6xl border-b-4 border-fuchsia-600 pb-4">
        <h1 
          className="text-4xl md:text-6xl lg:text-7xl font-digital tracking-widest glitch mb-4 uppercase" 
          data-text="SYS.CORRUPTION"
        >
          SYS.CORRUPTION
        </h1>
        <div className="flex gap-8 justify-center mt-6 text-3xl font-vt323 text-fuchsia-500">
          <div className="bg-black border border-cyan-400 p-2">DATA_RECOVERED: {score}</div>
          <div className="bg-black border border-fuchsia-500 p-2">MAX_CAPACITY: {highScore}</div>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-12 items-start justify-center w-full max-w-6xl z-10">
        <div className="flex-1 flex justify-center w-full">
          <SnakeGame 
            onScoreUpdate={(s) => {
              setScore(s);
              if (s > highScore) setHighScore(s);
            }} 
          />
        </div>
        
        <div className="w-full lg:w-96 shrink-0">
          <MusicPlayer onTrackChange={() => {}} />
        </div>
      </div>
    </div>
  );
}
