import React, { useState } from 'react';
import { Client } from 'boardgame.io/react';
import { SocketIO } from 'boardgame.io/multiplayer';
import { TheCurseGame } from './game/Game.js';
import GameBoard from './GameBoard.jsx';

const CurseClient = Client({
  game: TheCurseGame,
  board: GameBoard,
  multiplayer: SocketIO({ server: 'localhost:8000' }),
});

function App() {
  const [playerID, setPlayerID] = useState(null);
  const [matchID, setMatchID] = useState('match-1');

  if (playerID === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-curse-bg text-curse-text font-sans">
        <div className="bg-curse-card p-8 rounded-xl border border-curse-accent shadow-2xl max-w-md w-full">
          <h1 className="text-4xl font-bold mb-6 text-center text-curse-accent tracking-wider">THE CURSE</h1>
          <p className="text-center mb-8 opacity-75">Online Multiplayer Match</p>
          
          <div className="mb-4">
            <label className="block text-sm mb-2 opacity-80">Match ID</label>
            <input 
              type="text" 
              value={matchID}
              onChange={(e) => setMatchID(e.target.value)}
              className="w-full bg-black/30 border border-curse-accent/40 rounded p-2 focus:outline-none focus:border-curse-accent text-white"
            />
          </div>

          <div className="mb-8">
            <label className="block text-sm mb-2 opacity-80">Select Player</label>
            <div className="flex gap-2">
              <button 
                className="flex-1 py-2 bg-curse-accent/20 border border-curse-accent rounded hover:bg-curse-accent/50 transition-colors"
                onClick={() => setPlayerID('0')}
              >
                Player 1
              </button>
              <button 
                className="flex-1 py-2 bg-curse-accent/20 border border-curse-accent rounded hover:bg-curse-accent/50 transition-colors"
                onClick={() => setPlayerID('1')}
              >
                Player 2
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-curse-bg text-curse-text flex flex-col">
      <CurseClient playerID={playerID} matchID={matchID} />
    </div>
  );
}

export default App;
