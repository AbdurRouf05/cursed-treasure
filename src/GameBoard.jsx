import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from './Card.jsx';

export default function GameBoard({ G, ctx, moves, playerID, isActive }) {
  const [selectedCards, setSelectedCards] = useState([]);
  const [hoveredCardIndex, setHoveredCardIndex] = useState(null);
  const [isDealing, setIsDealing] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [lastEffect, setLastEffect] = useState(null);
  const [showTurnOverlay, setShowTurnOverlay] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [showAwakening, setShowAwakening] = useState(false);
  const [awakeningEffect, setAwakeningEffect] = useState(null);
  const timerRef = useRef(null);
  const overlayTimerRef = useRef(null);
  const prevPlayerRef = useRef(null);
  const TURN_DURATION = 15;

  useEffect(() => {
    const timer = setTimeout(() => setIsDealing(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  // Detect turn change → show overlay for 2.2s
  useEffect(() => {
    if (isDealing) return;
    if (prevPlayerRef.current !== null && prevPlayerRef.current !== ctx.currentPlayer) {
      if (!G.curseAwakenedEffect) {
        setShowTurnOverlay(true);
        clearTimeout(overlayTimerRef.current);
        overlayTimerRef.current = setTimeout(() => setShowTurnOverlay(false), 2200);
      }
    }
    prevPlayerRef.current = ctx.currentPlayer;
  }, [ctx.currentPlayer, isDealing, G.curseAwakenedEffect]);

  // Handle Awakening Overlay
  useEffect(() => {
    if (G.curseAwakenedEffect) {
      setAwakeningEffect(G.curseAwakenedEffect);
      setShowAwakening(true);
      setShowTurnOverlay(false);
      const timer = setTimeout(() => {
        setShowAwakening(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [G.curseAwakenedEffect]);

  // Countdown timer — resets every turn change
  useEffect(() => {
    if (isDealing) return;
    setTimeLeft(TURN_DURATION);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0.1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return Math.round((prev - 0.1) * 10) / 10;
      });
    }, 100);
    return () => clearInterval(timerRef.current);
  }, [ctx.currentPlayer, isDealing]);

  // Auto take pile when MY timer runs out
  useEffect(() => {
    if (timeLeft === 0 && isActive && G.discardPile.length > 0) {
      moves.takeDiscardPile({ isTimeout: true });
    }
  }, [timeLeft]);

  // Cleanup on unmount
  useEffect(() => () => {
    clearInterval(timerRef.current);
    clearTimeout(overlayTimerRef.current);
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
    if (selectedCards.length > 0 && !G.mustPlayRandom) {
      moves.playCards(selectedCards);
      setSelectedCards([]);
    }
  };

  const handleInterrupt = () => {
    // Find card 5 in hand and interrupt with it
    const card5Index = myHand.findIndex(c => c.value === 5);
    if (card5Index !== -1) {
      moves.interruptPlay(card5Index);
      setSelectedCards([]);
    }
  };

  const handleDeclineInterrupt = () => {
    moves.declineInterrupt();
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
  
  // Interrupt button: show when it's NOT my turn, interrupt window is open, and I have card 5
  const myHasCard5 = myHand.some(c => c.value === 5);
  const canInterrupt = !isActive && G.interruptWindow && G.interruptAvailableTo === playerID && myHasCard5;
  const canDeclineInterrupt = !isActive && G.interruptWindow && G.interruptAvailableTo === playerID;

  const cardImageMap = {
    1: 'the_almighty_card_1.png',
    2: 'time_skip_card_2.png',
    3: 'soul_swap_card_3.png',
    4: 'Chaos_Draw_card_4.png',
    5: 'The_Interrupter_card_5.png',
    6: 'urse_of_Gravity_card_6.png',
    7: 'Netral_card_7.png',
    8: 'The_Mimic_card_8.png',
    9: 'The_Annihilator_card_9.png',
    10: 'Netral_10.png'
  };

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
      {/* Curse Meter */}
      <div className="absolute top-6 right-[300px] flex flex-col items-center z-40 w-64">
        <h3 className="font-title text-curse-accent text-sm tracking-[0.2em] uppercase mb-1 drop-shadow-md">
          ☠ Curse Level
        </h3>
        <div className="w-full h-4 bg-gray-900 rounded-full border border-gray-700 overflow-hidden relative shadow-[0_0_10px_rgba(0,0,0,0.8)]">
          <motion.div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-purple-800 to-red-600"
            initial={{ width: 0 }}
            animate={{ width: `${G.curseLevel}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
          />
        </div>
        <div className="text-xs text-gray-400 mt-1 font-bold">{G.curseLevel} / 100</div>
      </div>

      {/* Help Button */}
      <button 
        onClick={() => setShowHelp(true)}
        className="absolute top-4 right-4 z-50 px-6 py-2 bg-gray-900 border border-gray-600 text-gray-300 hover:text-white hover:bg-gray-800 rounded-full font-title text-sm tracking-widest uppercase transition-colors"
      >
        📖 CARD ABILITIES
      </button>

      {/* Awakening Overlay */}
      <AnimatePresence>
        {showAwakening && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at center, rgba(150,0,0,0.4) 0%, rgba(0,0,0,0.9) 100%)' }}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.1, opacity: 0, y: -50 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="flex flex-col items-center gap-6"
            >
              <motion.h1
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
                className="text-7xl font-title font-bold text-red-500 uppercase text-center tracking-[0.2em]"
                style={{ textShadow: '0 0 50px rgba(239,68,68,1), 0 0 100px rgba(239,68,68,0.5)' }}
              >
                THE CURSE<br/>AWAKENS
              </motion.h1>
              
              <div className="bg-black/60 border border-red-900/50 px-8 py-4 rounded-xl backdrop-blur-sm">
                <h3 className="text-2xl font-title text-red-300 tracking-widest text-center uppercase">
                  {awakeningEffect === 1 && "Soul Swap!"}
                  {awakeningEffect === 2 && "Chaos Draw!"}
                  {awakeningEffect === 3 && "Decimation!"}
                </h3>
                <p className="text-red-400/80 text-sm mt-2 text-center">
                  {awakeningEffect === 1 && "The hands of fate have been switched."}
                  {awakeningEffect === 2 && "The active player must play blindly."}
                  {awakeningEffect === 3 && "Half of the active player's hand has turned to ash."}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                    <img
                      src={`/assets/${cardImageMap[c.val]}`}
                      alt={`Card ${c.val}`}
                      className="w-14 h-20 rounded-lg object-cover shrink-0 shadow-lg"
                    />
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

      {/* Turn Indicator Overlay */}
      <AnimatePresence>
        {showTurnOverlay && !isDealing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 z-45 flex items-center justify-center pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 100%)' }}
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 1.1, opacity: 0, y: -20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="flex flex-col items-center gap-4"
            >
              {isActive ? (
                <>
                  <motion.div
                    initial={{ letterSpacing: '0.5em', opacity: 0 }}
                    animate={{ letterSpacing: '0.2em', opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-5xl font-title font-bold uppercase"
                    style={{ color: '#f0d060', textShadow: '0 0 40px rgba(240,208,96,0.9), 0 0 80px rgba(240,208,96,0.4)' }}
                  >YOUR TURN</motion.div>
                  <div className="text-gray-300 font-title text-lg tracking-[0.3em] uppercase opacity-80">Choose your card</div>
                </>
              ) : (
                <>
                  <motion.div
                    initial={{ letterSpacing: '0.5em', opacity: 0 }}
                    animate={{ letterSpacing: '0.12em', opacity: 1 }}
                    transition={{ duration: 0.5 }}
                    className="text-4xl font-title font-bold uppercase"
                    style={{ color: '#ef4444', textShadow: '0 0 40px rgba(239,68,68,0.9), 0 0 80px rgba(239,68,68,0.4)' }}
                  >THE CURSE IS DECIDING...</motion.div>
                  <div className="text-gray-400 font-title text-base tracking-[0.25em] uppercase opacity-70">Fate turns its eye...</div>
                </>
              )}
              <div
                className="w-48 h-px mt-1"
                style={{
                  background: isActive
                    ? 'linear-gradient(to right, transparent, #f0d060, transparent)'
                    : 'linear-gradient(to right, transparent, #ef4444, transparent)'
                }}
              />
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
              initial={{ scale: 0, rotate: -180, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0, rotate: 180, opacity: 0 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.5 }}
              className="w-32 h-48 bg-curse-card border-2 border-curse-accent rounded-xl flex items-center justify-center shadow-[0_0_30px_rgba(157,78,221,0.8)]"
            >
              <span className="font-title text-2xl font-bold tracking-widest uppercase">Dealing</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Opponent Area */}
      <div className="flex flex-col items-center gap-2">
        {/* Mini Turn Ring */}
        <div className="flex items-center gap-3">
          <MiniRing
            timeLeft={timeLeft}
            duration={TURN_DURATION}
            isActive={ctx.currentPlayer === opponentID}
            color={ctx.currentPlayer === opponentID ? '#ef4444' : '#4b5563'}
          />
          <div className={`px-4 py-1.5 rounded-full font-title text-sm tracking-wider uppercase transition-all flex items-center gap-2 ${
            ctx.currentPlayer === opponentID
              ? 'bg-red-950/80 border border-red-700 text-red-400 font-bold shadow-[0_0_15px_rgba(239,68,68,0.3)]'
              : 'bg-gray-900/80 border border-gray-700 text-gray-500'
          }`}>
            {ctx.currentPlayer === opponentID ? (
              <>
                <span className="animate-pulse">⚔️</span> 
                <span>CURSE'S TURN</span>
              </>
            ) : 'Opponent'}
          </div>
        </div>
        
        <div className="flex items-center gap-8 mt-2">
          <div className="flex flex-col items-center">
            <motion.div 
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="relative w-16 h-24 rounded-lg overflow-hidden"
            >
              <img src="/assets/card_back.png" alt="Opponent Deck" className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <span className="text-white font-bold text-lg drop-shadow">{opponentDeckCount}</span>
              </div>
            </motion.div>
            <span className="text-xs text-gray-500 mt-1 uppercase font-title">Deck</span>
          </div>
          
          <div className="flex gap-[-20px] ml-4">
            {Array.from({ length: opponentHandCount }).map((_, i) => (
              <motion.div 
                key={`opp-${i}`}
                className="w-16 h-24 rounded-lg overflow-hidden -ml-4 shadow-lg"
                initial={{ opacity: 0, y: 100 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + (i * 0.2) }}
              >
                <img src="/assets/card_back.png" alt="Opponent Card" className="w-full h-full object-cover" />
              </motion.div>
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
              <div className="flex gap-1 justify-center items-end">
                {topPileCards.map((card, i) => (
                  <motion.div
                    key={`${card.id}-pile`}
                    initial={{ scale: 0, rotate: -45, y: -100, opacity: 0 }}
                    animate={{ scale: 1, rotate: (i - topPileCards.length/2) * 8, y: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    style={{ zIndex: i }}
                  >
                    <Card card={card} isSelected={false} onClick={() => {}} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <span className="text-gray-600 font-title uppercase tracking-widest">Empty</span>
            )}
          </AnimatePresence>
        </div>
        
        <div className="mt-4 flex flex-col items-center gap-2">
          {G.mustPlayLower && (
            <div className="px-4 py-1 rounded-full bg-yellow-900/60 border border-yellow-600 text-yellow-300 text-sm font-bold tracking-wider uppercase">
              ⚠️ Curse of Gravity — Play LOWER
            </div>
          )}
          {G.mustPlayRandom && isActive && (
            <div className="px-4 py-1 rounded-full bg-red-900/60 border border-red-600 text-red-300 text-sm font-bold tracking-wider uppercase animate-pulse">
              💀 Chaos Draw — Blind Play Only!
            </div>
          )}
          {G.mustPlayRandom && !isActive && (
            <div className="px-4 py-1 rounded-full bg-red-900/60 border border-red-600 text-red-300 text-sm font-bold tracking-wider uppercase">
              💀 Chaos Draw active for opponent
            </div>
          )}
          {(canInterrupt || canDeclineInterrupt) && (
            <div className="flex gap-3 items-center">
              <div className="px-4 py-1 rounded-full bg-purple-900/60 border border-purple-500 text-purple-200 text-sm font-bold tracking-wider uppercase animate-pulse">
                ⚡ Interrupt window open!
              </div>
              {canInterrupt && (
                <button
                  onClick={handleInterrupt}
                  className="px-5 py-2 bg-purple-700 hover:bg-purple-500 border-2 border-purple-300 text-white font-bold rounded-lg shadow-[0_0_15px_rgba(168,85,247,0.7)] transition-all text-sm font-title uppercase animate-pulse"
                >
                  ⚡ Interrupt!
                </button>
              )}
              {canDeclineInterrupt && (
                <button
                  onClick={handleDeclineInterrupt}
                  className="px-4 py-1 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-gray-300 font-bold rounded-lg transition-all text-sm font-title uppercase"
                >
                  Pass
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Player Area */}
      <div className="flex flex-col items-center w-full max-w-4xl relative">
        <div className="flex w-full justify-between items-end mb-4 px-4">
          {/* Mini Turn Ring */}
          <div className="flex items-center gap-3">
            <MiniRing
              timeLeft={timeLeft}
              duration={TURN_DURATION}
              isActive={isCurrentTurn}
              color={isCurrentTurn ? '#f0d060' : '#4b5563'}
            />
            <div className={`px-4 py-1.5 rounded-full font-title text-sm tracking-wider uppercase transition-all flex items-center gap-2 ${
              isCurrentTurn
                ? 'bg-curse-accent/20 border border-curse-accent text-[#f0d060] font-bold shadow-[0_0_15px_rgba(240,208,96,0.3)]'
                : 'bg-gray-900/80 border border-gray-700 text-gray-500'
            }`}>
              {isCurrentTurn ? (
                <>
                  <span className="animate-pulse">✨</span>
                  <span>YOUR TURN</span>
                </>
              ) : 'You'}
            </div>
          </div>
          
          <div className="flex items-center gap-6">
             <div className="flex flex-col items-center mr-4">
               <motion.div 
                 initial={{ opacity: 0, x: -100 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: 1.2 }}
                 className="relative w-16 h-24 rounded-lg overflow-hidden shadow-lg"
               >
                 <img src="/assets/card_back.png" alt="Your Deck" className="w-full h-full object-cover" />
                 <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                   <span className="text-white font-bold text-xl drop-shadow">{myDeckCount}</span>
                 </div>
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
                disabled={!isCurrentTurn || selectedCards.length === 0 || G.mustPlayRandom}
                title={G.mustPlayRandom ? 'Chaos Draw active — you must use Blind Play!' : ''}
                className="px-4 py-2 bg-curse-accent text-black hover:bg-white rounded-sm font-bold disabled:opacity-30 shadow-[0_0_10px_rgba(255,255,255,0.3)] transition-colors text-sm font-title uppercase"
              >
                {G.mustPlayRandom ? '🎲 Forced Blind!' : 'Play Cards'}
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Tooltip */}
        <div className="h-[72px] mb-2 w-full flex justify-center pointer-events-none">
          <AnimatePresence>
            {selectedCards.length > 0 && (
              <motion.div
                key="tooltip"
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="bg-black/80 backdrop-blur-md border border-curse-accent/40 rounded-lg shadow-[0_0_20px_rgba(157,78,221,0.2)] px-6 py-2 min-w-[300px] text-center pointer-events-auto"
              >
                {(() => {
                  const selectedCardValue = myHand[selectedCards[0]]?.value;
                  const abilityText = getCardAbilityText(selectedCardValue);
                  const isVanilla = selectedCardValue === 7 || selectedCardValue === 10;
                  const desc = ALL_CARDS.find(c => c.val === selectedCardValue)?.desc;
                  
                  return (
                    <>
                      <div className={`font-title uppercase text-lg leading-tight ${isVanilla ? 'text-gray-400' : 'text-[#f0d060]'}`}>
                        {abilityText || 'Normal Card'}
                      </div>
                      <div className="text-gray-300 text-xs mt-1 leading-tight">
                        {desc || 'No special ability.'}
                      </div>
                    </>
                  );
                })()}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Hand Cards — Mac Dock hover effect */}
        <div className="flex flex-wrap justify-center p-4 min-h-[160px] w-full bg-black/40 rounded-xl border border-gray-800 items-end">
          <AnimatePresence>
            {myHand.map((card, index) => {
              const isSelected = selectedCards.includes(index);
              const isHovered = hoveredCardIndex === index;
              // Neighbours of hovered card get slightly pushed
              const isNeighbour = hoveredCardIndex !== null && Math.abs(hoveredCardIndex - index) === 1;
              const marginX = isHovered ? 14 : isNeighbour ? 6 : 2;

              return (
                <motion.div
                  key={card.id}
                  layout
                  initial={{ y: 200, opacity: 0, scale: 0.3, rotate: -10 }}
                  animate={{ y: 0, opacity: 1, scale: 1, rotate: 0, marginLeft: marginX, marginRight: marginX }}
                  exit={{ scale: 0, opacity: 0, y: -100 }}
                  transition={{
                    layout: { type: 'spring', stiffness: 400, damping: 30 },
                    delay: isDealing ? 1.5 + (index * 0.1) : 0,
                    type: 'spring',
                    stiffness: 400,
                    damping: 25
                  }}
                  onHoverStart={() => setHoveredCardIndex(index)}
                  onHoverEnd={() => setHoveredCardIndex(null)}
                  style={{ position: 'relative', zIndex: isSelected ? 20 : isHovered ? 10 : 1 }}
                >
                  <Card
                    card={card}
                    isSelected={isSelected}
                    onClick={() => handleCardClick(index)}
                    isDealing={isDealing}
                  />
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
    case 1: return "The Almighty";
    case 2: return "Time Skip";
    case 3: return "Soul Swap";
    case 4: return "Chaos Draw";
    case 5: return "The Interrupter";
    case 6: return "Curse of Gravity";
    case 7: return "Vanilla";
    case 8: return "The Mimic";
    case 9: return "The Annihilator";
    case 10: return "Vanilla";
    default: return "";
  }
}

function MiniRing({ timeLeft, duration, isActive, color }) {
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  // If active, stroke goes from full to empty based on time. If inactive, fully dashed or empty.
  const strokeDashoffset = isActive 
    ? circumference - (timeLeft / duration) * circumference 
    : circumference;

  return (
    <div className="relative flex items-center justify-center w-12 h-12">
      {/* Background circle */}
      <svg className="absolute inset-0 w-full h-full -rotate-90">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="4"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-100 ease-linear"
        />
      </svg>
      {/* Time Text */}
      <span className={`font-title text-xs font-bold ${isActive ? '' : 'opacity-50'}`} style={{ color: isActive ? '#fff' : color }}>
        {isActive ? timeLeft.toFixed(1) : '-'}
      </span>
    </div>
  );
}
