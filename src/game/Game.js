import pkg from 'boardgame.io/dist/cjs/core.js';
const { INVALID_MOVE } = pkg;

function getCardValue(card) {
  if (card.value === 1) return 999; // 1 beats all
  return card.value;
}

function resolveAbilities(G, ctx, events, firstCardValue) {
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
}

function checkWin(G, ctx, events) {
  const player = G.players[ctx.currentPlayer];
  if (player.hand.length === 0 && player.deck.length === 0) {
    G.winner = ctx.currentPlayer;
    events.endGame({ winner: ctx.currentPlayer });
    return true;
  }
  return false;
}

function drawUpToTwo(player) {
  while (player.hand.length < 2 && player.deck.length > 0) {
    player.hand.push(player.deck.pop());
  }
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
      const playerDeck = deck.splice(0, cardsPerPlayer);
      players[i.toString()] = {
        hand: playerDeck.splice(0, 2),
        deck: playerDeck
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

      // Remove cards from hand
      cardIndices.sort((a, b) => b - a).forEach(index => {
        player.hand.splice(index, 1);
      });

      // Add to discard pile
      G.discardPile.push(cardsToPlay);

      drawUpToTwo(player);
      if (checkWin(G, ctx, events)) return;

      resolveAbilities(G, ctx, events, firstCardValue);
    },

    playTopDeck: ({ G, ctx, events }) => {
      const player = G.players[ctx.currentPlayer];
      if (player.deck.length === 0) return INVALID_MOVE;

      const card = player.deck.pop();
      let isValid = true;

      // Validation against discard pile top
      if (G.discardPile.length > 0) {
        const topCards = G.discardPile[G.discardPile.length - 1];
        let topValue = topCards[0].value;
        
        if (topValue === 8 && G.discardPile.length > 1) {
          topValue = G.discardPile[G.discardPile.length - 2][0].value;
        }

        const effectiveTopValue = topValue === 1 ? 999 : topValue;
        const effectivePlayValue = card.value === 1 ? 999 : card.value;

        if (G.mustPlayLower) {
          if (effectivePlayValue > effectiveTopValue && effectivePlayValue !== 999) isValid = false;
        } else {
          if (effectivePlayValue < effectiveTopValue && effectivePlayValue !== 999) isValid = false;
        }
      }

      if (isValid) {
        G.discardPile.push([card]);
        drawUpToTwo(player);
        if (checkWin(G, ctx, events)) return;
        resolveAbilities(G, ctx, events, card.value);
      } else {
        // Failed: take discard pile and the failed card
        player.hand.push(card);
        G.discardPile.forEach(cardGroup => {
          player.hand.push(...cardGroup);
        });
        G.discardPile = [];
        G.mustPlayLower = false;
        G.mustPlayRandom = false;
        events.endTurn();
      }
    },

    takeDiscardPile: ({ G, ctx, events }) => {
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
  },

  ai: {
    enumerate: (G, ctx) => {
      let moves = [];
      const player = G.players[ctx.currentPlayer];

      // Option 1: Play Cards from hand
      // To keep it simple, bot tries playing single cards, or pairs if they have them.
      // Let's generate all valid subsets of hand that have the same value.
      
      // Group hand indices by card value
      const valueGroups = {};
      player.hand.forEach((card, index) => {
        if (!valueGroups[card.value]) valueGroups[card.value] = [];
        valueGroups[card.value].push(index);
      });

      for (const value in valueGroups) {
        const indices = valueGroups[value];
        const effectivePlayValue = parseInt(value) === 1 ? 999 : parseInt(value);
        let isValid = true;
        
        if (G.discardPile.length > 0) {
          const topCards = G.discardPile[G.discardPile.length - 1];
          let topValue = topCards[0].value;
          if (topValue === 8 && G.discardPile.length > 1) {
            topValue = G.discardPile[G.discardPile.length - 2][0].value;
          }
          const effectiveTopValue = topValue === 1 ? 999 : topValue;

          if (G.mustPlayLower) {
            if (effectivePlayValue > effectiveTopValue && effectivePlayValue !== 999) isValid = false;
          } else {
            if (effectivePlayValue < effectiveTopValue && effectivePlayValue !== 999) isValid = false;
          }
        }

        if (isValid) {
          // Generate combinations (single, pair, etc.)
          // We can just play all of them for maximum efficiency, or each subset.
          // Let's just generate the "play all of this value" and "play single" move.
          moves.push({ move: 'playCards', args: [indices] });
          if (indices.length > 1) {
            moves.push({ move: 'playCards', args: [[indices[0]]] });
          }
        }
      }

      // Option 2: Play from top deck
      if (player.deck.length > 0) {
        moves.push({ move: 'playTopDeck', args: [] });
      }

      // Option 3: Take discard pile (always valid if discard pile is not empty)
      if (G.discardPile.length > 0) {
        moves.push({ move: 'takeDiscardPile', args: [] });
      }

      return moves;
    }
  }
};
