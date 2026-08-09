import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GameBoard({ G, ctx, moves, playerID, isActive }) {
  const [selectedCards, setSelectedCards] = useState([]);
  const [isDealing, setIsDealing] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsDealing(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  const isCurrentTurn = isActive && !isDealing;
  const myHand = G.players[playerID]?.hand || [];
  const myDeckCount = G.players[playerID]?.deck.length || 0;
  
  const opponentID = playerID === '0' ? '1' : '0';
  const opponentHandCount = G.players[opponentID]?.hand.length || 0;
  const opponentDeckCount = G.players[opponentID]?.deck.length || 0;

  const handleCardClick = (index) => {
    if (!isCurrentTurn) return;
    
    if (selectedCards.length > 0) {
      const firstSelectedValue = myHand[selectedCards[0]].value;
      const clickedCardValue = myHand[index].value;
      if (firstSelectedValue !== clickedCardValue) {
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

  const handlePlayTopDeck = () => {
    moves.playTopDeck();
    setSelectedCards([]);
  };

  const handleTakePile = () => {
    moves.takeDiscardPile();
    setSelectedCards([]);
  };

  const topPileCards = G.discardPile.length > 0 ? G.discardPile[G.discardPile.length - 1] : null;

  const ALL_CARDS = [
    { val: 1, desc: "Beats all other cards. Cannot be beaten except by another 1." },
    { val: 2, desc: "Skips the next player's turn." },
    { val: 3, desc: "Swaps all cards in your hand with the opponent's hand." },
    { val: 4, desc: "Forces the next player to draw and play randomly (Blind Play)." },
    { val: 5, desc: "Can interrupt out of turn to beat cards lower than 5." },
    { val: 6, desc: "Reverses the rule: Next player MUST play a LOWER value instead of higher." },
    { val: 7, desc: "No special ability." },
    { val: 8, desc: "Mirrors the value of the card currently on top of the pile." },
    { val: 9, desc: "Destroys the entire discard pile, removing it from play." },
    { val: 10, desc: "No special ability." }
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-between p-8 relative">
      {/* Help Button */}
      <button 
        onClick={() => setShowHelp(true)}
        className="absolute top-4 right-4 z-50 px-6 py-2 bg-gray-900 border border-gray-600 text-gray-300 hover:text-white hover:bg-gray-800 rounded-full font-title text-sm tracking-widest uppercase transition-colors"
      >
        ? Card Abilities
      </button>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 p-8"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="bg-gray-900 border-2 border-gray-600 rounded-xl p-8 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-[0_0_50px_rgba(255,255,255,0.1)]"
            >
              <div className="flex justify-between items-center mb-6 border-b border-gray-700 pb-4">
                <h2 className="text-3xl font-title text-curse-accent uppercase tracking-widest">Card Abilities</h2>
                <button onClick={() => setShowHelp(false)} className="text-gray-400 hover:text-white text-3xl">&times;</button>
              </div>
              <div className="overflow-y-auto pr-4 space-y-4 flex-1 custom-scrollbar">
                {ALL_CARDS.map(c => (
                  <div key={c.val} className="flex gap-4 items-center bg-black/50 p-4 rounded-lg border border-gray-800">
                    <div className="w-12 h-16 bg-curse-card border border-curse-accent rounded flex flex-col items-center justify-center shrink-0">
                      <span className="text-xl font-bold font-title text-curse-accent">{c.val}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg font-title uppercase tracking-wider text-gray-200">
                        {getCardAbilityText(c.val) || `Normal Card`}
                      </h3>
                      <p className="text-gray-400 text-sm mt-1">{c.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dealing Animation Overlay */}
      <AnimatePresence>
        {isDealing && (
          <motion.div 
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none"
          >
            <motion.div 
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.8, ease: "backOut" }}
              className="w-32 h-48 bg-curse-card border-2 border-curse-accent rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.2)]"
            >
              <span className="font-title text-2xl font-bold tracking-widest uppercase">Dealing</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Opponent Area */}
      <div className="flex flex-col items-center gap-2">
        <div className={`px-4 py-1 rounded-full ${ctx.currentPlayer === opponentID ? 'bg-curse-accent text-black font-bold' : 'bg-gray-800 text-gray-400'}`}>
          Opponent {ctx.currentPlayer === opponentID && "(Thinking...)"}
        </div>
        
        <div className="flex items-center gap-8 mt-2">
          <div className="flex flex-col items-center">
            <motion.div 
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="w-16 h-24 bg-gray-900 border-2 border-gray-600 rounded-lg flex items-center justify-center opacity-80"
            >
              <span className="text-white font-bold">{opponentDeckCount}</span>
            </motion.div>
            <span className="text-xs text-gray-500 mt-1 uppercase font-title">Deck</span>
          </div>
          
          <div className="flex gap-[-20px] ml-4">
            {Array.from({ length: opponentHandCount }).map((_, i) => (
              <motion.div 
                key={`opp-${i}`}
                className="w-16 h-24 bg-curse-card border border-gray-700 rounded-lg -ml-4"
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + (i * 0.2) }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Center Board (Discard Pile) */}
      <div className="flex flex-col items-center relative w-full h-64 justify-center">
        {G.winner !== null && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 rounded-xl">
            <h2 className="text-6xl text-curse-accent font-bold font-title uppercase tracking-widest shadow-white">
              {G.winner === playerID ? "YOU WON!" : "YOU LOST!"}
            </h2>
          </div>
        )}
        
        <div className="w-64 h-64 border-2 border-dashed border-gray-700 rounded-2xl flex items-center justify-center relative bg-black/30">
          <AnimatePresence>
            {topPileCards ? (
              <div className="flex gap-2">
                {topPileCards.map((card, i) => (
                  <motion.div
                    key={`${card.id}-pile`}
                    initial={{ scale: 0, rotate: -20, opacity: 0 }}
                    animate={{ scale: 1, rotate: (i - topPileCards.length/2) * 10, opacity: 1 }}
                    className="w-24 h-36 bg-curse-card border-2 border-curse-accent rounded-xl flex flex-col items-center justify-center shadow-[0_0_15px_rgba(255,255,255,0.2)]"
                  >
                    <span className="text-4xl font-bold font-title">{card.value}</span>
                    <span className="text-[10px] mt-2 opacity-60 text-center px-1 leading-tight uppercase font-title tracking-wider text-curse-accent">
                      {getCardAbilityText(card.value)}
                    </span>
                  </motion.div>
                ))}
              </div>
            ) : (
              <span className="text-gray-600 font-title uppercase tracking-widest">Empty</span>
            )}
          </AnimatePresence>
        </div>
        
        <div className="mt-4 flex gap-4 text-sm text-curse-accent font-bold tracking-wider uppercase">
          {G.mustPlayLower && <span>⚠️ Next must play LOWER</span>}
          {G.mustPlayRandom && <span>⚠️ Next must play RANDOM</span>}
        </div>
      </div>

      {/* Player Area */}
      <div className="flex flex-col items-center w-full max-w-4xl relative">
        <div className="flex w-full justify-between items-end mb-4 px-4">
          <div className={`px-4 py-1 rounded-full flex flex-col items-center ${isCurrentTurn ? 'bg-curse-accent text-black font-bold' : 'bg-gray-800 text-gray-400'}`}>
            <span>You {isCurrentTurn && "(Your Turn)"}</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center mr-4">
               <motion.div 
                 initial={{ opacity: 0, x: -100 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: 1.2 }}
                 className="w-16 h-24 bg-gray-900 border-2 border-gray-400 rounded-lg flex items-center justify-center shadow-lg relative"
               >
                 <span className="text-white font-bold text-xl">{myDeckCount}</span>
               </motion.div>
               <span className="text-xs text-gray-400 mt-1 uppercase font-title">Your Deck</span>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleTakePile}
                disabled={!isCurrentTurn || G.discardPile.length === 0}
                className="px-4 py-2 bg-transparent border-2 border-gray-500 text-gray-300 hover:bg-gray-800 rounded-sm font-bold disabled:opacity-30 transition-colors text-sm font-title uppercase"
              >
                Take Pile
              </button>
              <button
                onClick={handlePlayTopDeck}
                disabled={!isCurrentTurn || myDeckCount === 0}
                className="px-4 py-2 bg-transparent border-2 border-gray-400 text-gray-200 hover:bg-gray-700 rounded-sm font-bold disabled:opacity-30 transition-colors text-sm font-title uppercase"
              >
                Blind Play
              </button>
              <button
                onClick={handlePlayCards}
                disabled={!isCurrentTurn || selectedCards.length === 0}
                className="px-4 py-2 bg-curse-accent text-black hover:bg-white rounded-sm font-bold disabled:opacity-30 shadow-[0_0_10px_rgba(255,255,255,0.3)] transition-colors text-sm font-title uppercase"
              >
                Play Cards
              </button>
            </div>
          </div>
        </div>

        {/* Hand Cards */}
        <div className="flex flex-wrap justify-center gap-2 mt-4 p-4 min-h-[160px] w-full bg-black/40 rounded-xl border border-gray-800">
          <AnimatePresence>
            {myHand.map((card, index) => {
              const isSelected = selectedCards.includes(index);
              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ y: -100, opacity: 0, scale: 0.5 }}
                  animate={{ 
                    y: isSelected ? -20 : 0, 
                    opacity: 1,
                    scale: isSelected ? 1.05 : 1
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ delay: isDealing ? 1.5 + (index * 0.2) : 0 }}
                  whileHover={!isDealing ? { y: isSelected ? -20 : -10 } : {}}
                  onClick={() => handleCardClick(index)}
                  className={`w-20 h-32 rounded-xl flex items-center justify-center cursor-pointer transition-colors border-2 shadow-lg ${
                    isSelected ? 'bg-curse-card border-curse-accent' : 'bg-gray-900 border-gray-600 hover:border-gray-400'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <span className={`text-3xl font-bold font-title ${isSelected ? 'text-curse-accent' : 'text-gray-300'}`}>
                      {card.value}
                    </span>
                    <span className="text-[10px] mt-2 opacity-60 text-center px-1 leading-tight uppercase font-title tracking-wider">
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
