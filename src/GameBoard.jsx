import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GameBoard({ G, ctx, moves, playerID, isActive }) {
  const [selectedCards, setSelectedCards] = useState([]);

  const isCurrentTurn = isActive;
  const myHand = G.players[playerID]?.hand || [];
  const opponentID = playerID === '0' ? '1' : '0';
  const opponentHandCount = G.players[opponentID]?.hand.length || 0;

  const handleCardClick = (index) => {
    if (!isCurrentTurn) return;
    
    // Only allow selecting cards of the same value
    if (selectedCards.length > 0) {
      const firstSelectedValue = myHand[selectedCards[0]].value;
      const clickedCardValue = myHand[index].value;
      if (firstSelectedValue !== clickedCardValue) {
        // If clicking a different value, clear selection and select this one
        setSelectedCards([index]);
        return;
      }
    }

    if (selectedCards.includes(index)) {
      setSelectedCards(selectedCards.filter(i => i !== index));
    } else {
      setSelectedCards([...selectedCards, index]);
    }
  };

  const handlePlayCards = () => {
    if (selectedCards.length > 0) {
      moves.playCards(selectedCards);
      setSelectedCards([]);
    }
  };

  const handleTakePile = () => {
    moves.takeDiscardPile();
    setSelectedCards([]);
  };

  // Rendering the top card(s) of the discard pile
  const topPileCards = G.discardPile.length > 0 ? G.discardPile[G.discardPile.length - 1] : null;

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-8">
      {/* Opponent Area */}
      <div className="flex flex-col items-center gap-2">
        <div className={`px-4 py-1 rounded-full ${ctx.currentPlayer === opponentID ? 'bg-curse-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
          Opponent {ctx.currentPlayer === opponentID && "(Thinking...)"}
        </div>
        <div className="flex gap-[-20px] ml-4 mt-2">
          {Array.from({ length: opponentHandCount }).map((_, i) => (
            <motion.div 
              key={`opp-${i}`}
              className="w-16 h-24 bg-curse-card border border-gray-600 rounded-lg -ml-4"
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            />
          ))}
        </div>
      </div>

      {/* Center Board (Discard Pile) */}
      <div className="flex flex-col items-center relative w-full h-64 justify-center">
        {G.winner !== null && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 rounded-xl">
            <h2 className="text-4xl text-curse-highlight font-bold">
              {G.winner === playerID ? "YOU WON!" : "YOU LOST!"}
            </h2>
          </div>
        )}
        
        <div className="w-64 h-64 border-2 border-dashed border-gray-600 rounded-2xl flex items-center justify-center relative">
          <AnimatePresence>
            {topPileCards ? (
              <div className="flex gap-2">
                {topPileCards.map((card, i) => (
                  <motion.div
                    key={`${card.id}-pile`}
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: (i - topPileCards.length/2) * 10 }}
                    className="w-24 h-36 bg-curse-card border-2 border-curse-accent rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(157,78,221,0.5)]"
                  >
                    <span className="text-3xl font-bold">{card.value}</span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <span className="text-gray-500">Empty Pile</span>
            )}
          </AnimatePresence>
        </div>
        
        {/* Modifiers info */}
        <div className="mt-4 flex gap-4 text-sm text-curse-highlight">
          {G.mustPlayLower && <span>⚠️ Next must play LOWER</span>}
          {G.mustPlayRandom && <span>⚠️ Next must play RANDOM</span>}
        </div>
      </div>

      {/* Player Area */}
      <div className="flex flex-col items-center w-full max-w-4xl relative">
        <div className="flex w-full justify-between items-end mb-4 px-4">
          <div className={`px-4 py-1 rounded-full ${isCurrentTurn ? 'bg-curse-accent text-white' : 'bg-gray-800 text-gray-400'}`}>
            You {isCurrentTurn && "(Your Turn)"}
          </div>
          
          <div className="flex gap-4">
            <button
              onClick={handleTakePile}
              disabled={!isCurrentTurn || G.discardPile.length === 0}
              className="px-6 py-2 bg-curse-danger/80 hover:bg-curse-danger rounded-lg font-bold disabled:opacity-50 transition-colors"
            >
              Take Pile
            </button>
            <button
              onClick={handlePlayCards}
              disabled={!isCurrentTurn || selectedCards.length === 0}
              className="px-6 py-2 bg-curse-accent hover:bg-[#b56ef5] rounded-lg font-bold disabled:opacity-50 shadow-[0_0_10px_rgba(157,78,221,0.5)] transition-colors"
            >
              Play Cards
            </button>
          </div>
        </div>

        {/* Hand Cards */}
        <div className="flex flex-wrap justify-center gap-2 mt-4 p-4 min-h-[160px] w-full bg-black/20 rounded-xl">
          <AnimatePresence>
            {myHand.map((card, index) => {
              const isSelected = selectedCards.includes(index);
              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ 
                    y: isSelected ? -20 : 0, 
                    opacity: 1,
                    scale: isSelected ? 1.05 : 1
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  whileHover={{ y: isSelected ? -20 : -10 }}
                  onClick={() => handleCardClick(index)}
                  className={`w-20 h-32 rounded-xl flex items-center justify-center cursor-pointer transition-colors border-2 shadow-lg ${
                    isSelected ? 'bg-curse-card border-curse-highlight' : 'bg-[#2a1b38] border-gray-600 hover:border-gray-400'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <span className={`text-2xl font-bold ${isSelected ? 'text-curse-highlight' : 'text-gray-300'}`}>
                      {card.value}
                    </span>
                    <span className="text-[10px] mt-2 opacity-50 text-center px-1 leading-tight">
                      {getCardAbilityText(card.value)}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function getCardAbilityText(val) {
  switch(val) {
    case 1: return "Beats All";
    case 2: return "Skip Next";
    case 3: return "Swap Hand";
    case 4: return "Next: Random";
    case 5: return "Interrupt < 5";
    case 6: return "Next: Lower";
    case 7: return "None";
    case 8: return "Mirror Top";
    case 9: return "Destroy Pile";
    case 10: return "None";
    default: return "";
  }
}
