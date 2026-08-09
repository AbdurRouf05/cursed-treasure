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
      <div className="w-screen h-screen flex flex-col items-center justify-center bg-curse-bg text-curse-text font-sans">
        <h1 className="text-8xl font-bold mb-12 text-curse-accent font-title tracking-widest text-center uppercase">
          The Curse
        </h1>
        <button 
          onClick={() => setHasStarted(true)}
          className="px-12 py-4 bg-transparent border-2 border-curse-accent text-curse-accent hover:bg-curse-accent hover:text-black font-bold text-2xl tracking-widest transition-all duration-300 rounded-sm font-title uppercase"
        >
          Play Game
        </button>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-curse-bg text-curse-text flex flex-col relative">
      {/* POV Switcher */}
      <div className="absolute top-4 left-4 z-50 flex gap-2">
        <button 
          onClick={() => setPov('0')}
          className={`px-4 py-2 border-2 rounded-sm font-bold font-title text-sm tracking-wider uppercase transition-colors ${pov === '0' ? 'bg-curse-accent text-black border-curse-accent' : 'bg-black text-gray-400 border-gray-600 hover:border-gray-400'}`}
        >
          POV: Player 1
        </button>
        <button 
          onClick={() => setPov('1')}
          className={`px-4 py-2 border-2 rounded-sm font-bold font-title text-sm tracking-wider uppercase transition-colors ${pov === '1' ? 'bg-curse-accent text-black border-curse-accent' : 'bg-black text-gray-400 border-gray-600 hover:border-gray-400'}`}
        >
          POV: Player 2
        </button>
      </div>

      <CurseClient playerID={pov} />
    </div>
  );
}

export default App;
