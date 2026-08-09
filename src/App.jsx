import React, { useState } from 'react';
import { Client } from 'boardgame.io/react';
import { TheCurseGame } from './game/Game.js';
import GameBoard from './GameBoard.jsx';

const CurseClient = Client({
  game: TheCurseGame,
  board: GameBoard,
  debug: false,
});

function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [pov, setPov] = useState('0');

  if (!hasStarted) {
    return (
      <div 
        className="w-screen h-screen flex flex-col items-center justify-center bg-curse-bg text-curse-text font-sans bg-cover bg-center bg-no-repeat relative"
        style={{ backgroundImage: 'url(/assets/background_2.jpeg)' }}
      >
        <div className="absolute inset-0 bg-black/20 z-0 pointer-events-none"></div>
        <div className="z-10 flex flex-col items-center">
          <h1 className="text-8xl font-bold mb-12 text-curse-accent font-title tracking-widest text-center uppercase drop-shadow-[0_0_25px_rgba(157,78,221,0.8)]">
            The Curse
          </h1>
          <button 
            onClick={() => setHasStarted(true)}
            className="px-12 py-4 bg-black/40 border-2 border-curse-accent text-curse-accent hover:bg-curse-accent hover:text-black font-bold text-2xl tracking-widest transition-all duration-300 rounded-sm font-title uppercase backdrop-blur-sm shadow-[0_0_15px_rgba(157,78,221,0.5)] hover:shadow-[0_0_30px_rgba(157,78,221,0.8)]"
          >
            Play Game
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="w-screen h-screen overflow-hidden bg-curse-bg text-curse-text flex flex-col relative bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'url(/assets/background.jpeg)', filter: 'brightness(1.35) contrast(0.95)' }}
    >
      <div className="absolute inset-0 bg-black/5 z-0 pointer-events-none"></div>
      
      {/* POV Switcher */}
      <div className="absolute top-4 left-4 z-50 flex gap-2">
        <button 
          onClick={() => setPov('0')}
          className={`px-4 py-2 border-2 rounded-sm font-bold font-title text-sm tracking-wider uppercase transition-colors ${pov === '0' ? 'bg-curse-accent text-black border-curse-accent' : 'bg-black/50 text-gray-400 border-gray-600 hover:border-gray-400 backdrop-blur-sm'}`}
        >
          POV: Player 1
        </button>
        <button 
          onClick={() => setPov('1')}
          className={`px-4 py-2 border-2 rounded-sm font-bold font-title text-sm tracking-wider uppercase transition-colors ${pov === '1' ? 'bg-curse-accent text-black border-curse-accent' : 'bg-black/50 text-gray-400 border-gray-600 hover:border-gray-400 backdrop-blur-sm'}`}
        >
          POV: Player 2
        </button>
      </div>

      <div className="z-10 flex-1 flex flex-col">
        <CurseClient playerID={pov} />
      </div>
    </div>
  );
}

export default App;
