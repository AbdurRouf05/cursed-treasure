import pkg from 'boardgame.io/dist/cjs/core.js';
const { INVALID_MOVE } = pkg;

function getCardValue(card) {
  if (card.value === 1) return 999; // 1 beats all
  return card.value;
}

function getEffectiveTopValue(G) {
  if (G.discardPile.length === 0) return null;
  const topCards = G.discardPile[G.discardPile.length - 1];
  let topValue = topCards[0].value;
  // Mirror effect logic (card 8)
  if (topValue === 8 && G.discardPile.length > 1) {
    topValue = G.discardPile[G.discardPile.length - 2][0].value;
  }
  return topValue === 1 ? 999 : topValue;
}

function isPlayValid(playValue, G) {
  const effectiveTopValue = getEffectiveTopValue(G);
  if (effectiveTopValue === null) return true; // empty pile, any card valid
  const effectivePlayValue = playValue === 1 ? 999 : playValue;
  if (G.mustPlayLower) {
    return effectivePlayValue <= effectiveTopValue || effectivePlayValue === 999;
  } else {
    return effectivePlayValue >= effectiveTopValue || effectivePlayValue === 999;
  }
}

function resolveAbilities(G, ctx, events, firstCardValue) {
  // Reset modifiers at start of each resolution
  G.mustPlayLower = false;
  G.interruptWindow = false;
  G.interruptAvailableTo = null;
  let nextPlayerSkip = false;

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
    case 3: {
      // Swap hand with next player
      const nextPlayer = (parseInt(ctx.currentPlayer) + 1) % ctx.numPlayers;
      const temp = G.players[ctx.currentPlayer].hand;
      G.players[ctx.currentPlayer].hand = G.players[nextPlayer.toString()].hand;
      G.players[nextPlayer.toString()].hand = temp;
      break;
    }
    case 4:
      // Next player must play random (Chaos Draw)
      G.mustPlayRandom = true;
      break;
    case 5:
      // Card 5 itself was played — no extra effect on the player
      // The interrupt window is opened when ANOTHER card < 5 is on the pile (handled below)
      break;
    default:
      break;
  }

  G.passCount = 0;

  // Open interrupt window if the card just played has value < 5 (and it's not card 5 itself)
  // The NEXT player can interrupt with card 5
  if (firstCardValue < 5 && firstCardValue !== 0) {
    const nextPlayerID = ((parseInt(ctx.currentPlayer) + 1) % ctx.numPlayers).toString();
    const nextPlayerHand = G.players[nextPlayerID]?.hand || [];
    const hasCard5 = nextPlayerHand.some(c => c.value === 5);
    if (hasCard5) {
      G.interruptWindow = true;
      G.interruptAvailableTo = nextPlayerID;
      G.interruptTargetValue = firstCardValue;
    }
  }

  if (nextPlayerSkip) {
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

function triggerCurseAwakening(G, ctx, random) {
  if (G.curseLevel >= 100) {
    const effectRoll = random.Die(3); // 1, 2, or 3
    G.curseAwakenedEffect = effectRoll;
    const playerID = ctx.currentPlayer;
    
    switch (effectRoll) {
      case 1:
        // Soul Swap
        const nextPlayer = (parseInt(playerID) + 1) % ctx.numPlayers;
        const temp = G.players[playerID].hand;
        G.players[playerID].hand = G.players[nextPlayer.toString()].hand;
        G.players[nextPlayer.toString()].hand = temp;
        break;
      case 2:
        // Chaos Draw
        G.mustPlayRandom = true;
        break;
      case 3:
        // Decimation (discard half hand, round down)
        const hand = G.players[playerID].hand;
        const discardCount = Math.floor(hand.length / 2);
        if (discardCount > 0) {
          const discarded = hand.splice(0, discardCount);
          G.discardPile.push(discarded);
        }
        break;
      default:
        break;
    }
    G.curseLevel = 0;
  }
}

export const TheCurseGame = {
  name: 'the-curse',

  setup: ({ ctx, random }) => {
    let deck = [];
    for (let i = 1; i <= 10; i++) {
      for (let j = 0; j < 5; j++) {
        deck.push({ id: `${i}-${j}`, value: i });
      }
    }

    deck = random.Shuffle(deck);

    const players = {};
    const numPlayers = ctx.numPlayers;
    const cardsPerPlayer = Math.floor(deck.length / numPlayers);

    for (let i = 0; i < numPlayers; i++) {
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
      interruptWindow: false,
      interruptAvailableTo: null,
      interruptTargetValue: null,
      passCount: 0,
      winner: null,
      curseLevel: 0,
      curseAwakenedEffect: null
    };
  },

  turn: {
    moveLimit: 1,
  },

  moves: {
    playCards: ({ G, ctx, events, random }, cardIndices) => {
      // --- CHAOS DRAW enforcement ---
      // If mustPlayRandom is active, player cannot choose their own cards
      if (G.mustPlayRandom) return INVALID_MOVE;

      const player = G.players[ctx.currentPlayer];
      const cardsToPlay = cardIndices.map(index => player.hand[index]);

      // Validation 1: All selected cards must have the same value
      const firstCardValue = cardsToPlay[0].value;
      const allSame = cardsToPlay.every(c => c.value === firstCardValue);
      if (!allSame) return INVALID_MOVE;

      // Validation 2: Check against discard pile top
      if (!isPlayValid(firstCardValue, G)) return INVALID_MOVE;

      // Clear previous awakening effect if any
      G.curseAwakenedEffect = null;

      // --- CURSE LEVEL UPDATE ---
      if (firstCardValue !== 7 && firstCardValue !== 10) {
        G.curseLevel += 10;
      }
      if (cardsToPlay.length > 1) {
        G.curseLevel += 5;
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
      triggerCurseAwakening(G, ctx, random);
    },

    playTopDeck: ({ G, ctx, events, random }) => {
      const player = G.players[ctx.currentPlayer];
      if (player.deck.length === 0) return INVALID_MOVE;

      const card = player.deck.pop();
      const isValid = isPlayValid(card.value, G);

      // Clear previous awakening effect if any
      G.curseAwakenedEffect = null;

      // After using Chaos Draw (forced blind play), always reset the flag
      G.mustPlayRandom = false;

      if (isValid) {
        // --- CURSE LEVEL UPDATE ---
        if (card.value !== 7 && card.value !== 10) {
          G.curseLevel += 10;
        }

        G.discardPile.push([card]);
        drawUpToTwo(player);
        if (checkWin(G, ctx, events)) return;
        resolveAbilities(G, ctx, events, card.value);
        triggerCurseAwakening(G, ctx, random);
      } else {
        // Failed blind play: take discard pile + failed card
        G.curseLevel += 20;
        player.hand.push(card);
        G.discardPile.forEach(cardGroup => {
          player.hand.push(...cardGroup);
        });
        G.discardPile = [];
        G.mustPlayLower = false;
        G.mustPlayRandom = false;
        G.interruptWindow = false;
        triggerCurseAwakening(G, ctx, random);
        events.endTurn();
      }
    },

    takeDiscardPile: ({ G, ctx, events, random }, options = {}) => {
      const isTimeout = options.isTimeout || false;
      
      // Clear previous awakening effect if any
      G.curseAwakenedEffect = null;

      // --- CURSE LEVEL UPDATE ---
      G.curseLevel += isTimeout ? 15 : 20;

      const player = G.players[ctx.currentPlayer];

      G.discardPile.forEach(cardGroup => {
        player.hand.push(...cardGroup);
      });

      G.discardPile = [];
      G.mustPlayLower = false;
      G.mustPlayRandom = false;
      G.interruptWindow = false;
      G.interruptAvailableTo = null;

      triggerCurseAwakening(G, ctx, random);
      events.endTurn();
    },

    // --- THE INTERRUPTER (Card 5) ---
    // Called by a NON-ACTIVE player when interruptWindow is open
    interruptPlay: ({ G, ctx, events }, cardIndex) => {
      // Only the player designated for interrupt can use this
      if (G.interruptAvailableTo !== ctx.currentPlayer) return INVALID_MOVE;
      if (!G.interruptWindow) return INVALID_MOVE;

      const player = G.players[ctx.currentPlayer];
      const card = player.hand[cardIndex];

      if (!card || card.value !== 5) return INVALID_MOVE;

      // Card 5 can only interrupt cards with value < 5
      if (G.interruptTargetValue >= 5) return INVALID_MOVE;

      // Remove card 5 from hand
      player.hand.splice(cardIndex, 1);

      // Place card 5 on top of discard pile
      G.discardPile.push([card]);

      // Close interrupt window
      G.interruptWindow = false;
      G.interruptAvailableTo = null;
      G.interruptTargetValue = null;

      drawUpToTwo(player);
      if (checkWin(G, ctx, events)) return;

      // Turn passes BACK to the player who originally played (since the interrupter "cut in")
      const originalPlayer = ((parseInt(ctx.currentPlayer) - 1 + ctx.numPlayers) % ctx.numPlayers).toString();
      events.endTurn({ next: originalPlayer });
    },

    declineInterrupt: ({ G, ctx, events }) => {
      // Player chooses not to interrupt
      if (G.interruptAvailableTo !== ctx.currentPlayer) return INVALID_MOVE;
      G.interruptWindow = false;
      G.interruptAvailableTo = null;
      G.interruptTargetValue = null;
      // Turn already moved to this player; proceed normally — do NOT end turn, just clear window
      // This is a "no-op" that clears the interrupt state
    },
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

      // If Chaos Draw active — only option is blind play
      if (G.mustPlayRandom) {
        if (player.deck.length > 0) {
          moves.push({ move: 'playTopDeck', args: [] });
        }
        return moves;
      }

      // If interrupt window open for this player — consider interrupting
      if (G.interruptWindow && G.interruptAvailableTo === ctx.currentPlayer) {
        const card5Index = player.hand.findIndex(c => c.value === 5);
        if (card5Index !== -1) {
          moves.push({ move: 'interruptPlay', args: [card5Index] });
        }
        moves.push({ move: 'declineInterrupt', args: [] });
        return moves;
      }

      // Group hand indices by card value
      const valueGroups = {};
      player.hand.forEach((card, index) => {
        if (!valueGroups[card.value]) valueGroups[card.value] = [];
        valueGroups[card.value].push(index);
      });

      for (const value in valueGroups) {
        const indices = valueGroups[value];
        if (isPlayValid(parseInt(value), G)) {
          moves.push({ move: 'playCards', args: [indices] });
          if (indices.length > 1) {
            moves.push({ move: 'playCards', args: [[indices[0]]] });
          }
        }
      }

      if (player.deck.length > 0) {
        moves.push({ move: 'playTopDeck', args: [] });
      }

      if (G.discardPile.length > 0) {
        moves.push({ move: 'takeDiscardPile', args: [] });
      }

      return moves;
    }
  }
};
