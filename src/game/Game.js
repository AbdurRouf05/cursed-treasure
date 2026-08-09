import pkg from 'boardgame.io/dist/cjs/core.js';
const { INVALID_MOVE } = pkg;

function getCardValue(card) {
  if (card.value === 1) return 999; // 1 beats all
  return card.value;
}

export const TheCurseGame = {
  name: 'the-curse',
  
  setup: ({ ctx, random }) => {
    let deck = [];
    for(let i=1; i<=10; i++) {
      for(let j=0; j<5; j++) {
        deck.push({ id: `${i}-${j}`, value: i });
      }
    }
    
    deck = random.Shuffle(deck);
    
    const players = {};
    const numPlayers = ctx.numPlayers;
    const cardsPerPlayer = Math.floor(deck.length / numPlayers);
    
    for(let i=0; i<numPlayers; i++) {
      players[i.toString()] = {
        hand: deck.splice(0, cardsPerPlayer)
      };
    }
    
    return {
      players,
      setAsideDeck: deck,
      discardPile: [],
      mustPlayLower: false,
      mustPlayRandom: false,
      passCount: 0,
      winner: null
    };
  },

  turn: {
    moveLimit: 1,
  },

  moves: {
    playCards: ({ G, ctx, events, random }, cardIndices) => {
      const player = G.players[ctx.currentPlayer];
      const cardsToPlay = cardIndices.map(index => player.hand[index]);
      
      // Validation 1: All selected cards must have the same value
      const firstCardValue = cardsToPlay[0].value;
      const allSame = cardsToPlay.every(c => c.value === firstCardValue);
      if (!allSame) return INVALID_MOVE;

      // Validation 2: Check against discard pile top
      if (G.discardPile.length > 0) {
        const topCards = G.discardPile[G.discardPile.length - 1];
        let topValue = topCards[0].value;
        
        // Mirror effect logic (card 8)
        if (topValue === 8 && G.discardPile.length > 1) {
          topValue = G.discardPile[G.discardPile.length - 2][0].value;
        }

        const effectiveTopValue = topValue === 1 ? 999 : topValue;
        const effectivePlayValue = firstCardValue === 1 ? 999 : firstCardValue;

        if (G.mustPlayLower) {
          if (effectivePlayValue > effectiveTopValue && effectivePlayValue !== 999) return INVALID_MOVE;
        } else {
          if (effectivePlayValue < effectiveTopValue && effectivePlayValue !== 999) return INVALID_MOVE;
        }
      }

      // If must play random, check if they actually played a random valid card? 
      // For now, if forced random, we bypass their choice and pick random for them if this is a random move.
      // Let's keep it simple: if they can play, they just play.

      // Remove cards from hand
      // Sort indices descending to remove without affecting other indices
      cardIndices.sort((a, b) => b - a).forEach(index => {
        player.hand.splice(index, 1);
      });

      // Add to discard pile (we push the array of played cards as one group)
      G.discardPile.push(cardsToPlay);

      // Check win condition
      if (player.hand.length === 0) {
        G.winner = ctx.currentPlayer;
        events.endGame({ winner: ctx.currentPlayer });
        return;
      }

      // Reset modifiers
      G.mustPlayLower = false;
      let nextPlayerSkip = false;

      // Resolve Abilities
      switch (firstCardValue) {
        case 9:
          // Destroy discard pile
          G.discardPile = [];
          break;
        case 6:
          // Next player must play lower
          G.mustPlayLower = true;
          break;
        case 2:
          // Skip next player
          nextPlayerSkip = true;
          break;
        case 3:
          // Swap hand with next player (simplified)
          const nextPlayer = (parseInt(ctx.currentPlayer) + 1) % ctx.numPlayers;
          const temp = G.players[ctx.currentPlayer].hand;
          G.players[ctx.currentPlayer].hand = G.players[nextPlayer.toString()].hand;
          G.players[nextPlayer.toString()].hand = temp;
          break;
        case 4:
          // Next player must play random
          G.mustPlayRandom = true;
          break;
        case 5:
          // Interrupt logic is complex, we will handle it via active players in the future.
          break;
        default:
          break;
      }

      G.passCount = 0;
      
      if (nextPlayerSkip) {
        // Skip one turn
        events.endTurn({ next: ((parseInt(ctx.currentPlayer) + 2) % ctx.numPlayers).toString() });
      } else {
        events.endTurn();
      }
    },

    takeDiscardPile: ({ G, ctx, events }) => {
      // Player takes all cards in discard pile to their hand
      const player = G.players[ctx.currentPlayer];
      
      G.discardPile.forEach(cardGroup => {
        player.hand.push(...cardGroup);
      });
      
      G.discardPile = [];
      G.mustPlayLower = false;
      G.mustPlayRandom = false;

      events.endTurn();
    }
  },

  endIf: ({ G, ctx }) => {
    if (G.winner !== null) {
      return { winner: G.winner };
    }
  }
};
