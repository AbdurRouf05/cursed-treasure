import pkg from 'boardgame.io/dist/cjs/server.js';
const { Server, Origins } = pkg;
import { TheCurseGame } from './src/game/Game.js';

const server = Server({
  games: [TheCurseGame],
  origins: [Origins.LOCALHOST, '*'], // Allow any origin for testing
});

server.run(8000, () => {
  console.log("The Curse Game Server is running on port 8000...");
});
