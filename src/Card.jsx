import React from 'react';
import { motion } from 'framer-motion';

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

function getCardStyle(value) {
  const filename = cardImageMap[value] || 'Netral_10.png';
  return {
    backgroundImage: `url(/assets/${filename})`,
    backgroundSize: '100% 100%',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };
}

export default function Card({ card, isSelected, isOpponent, onClick }) {
  if (isOpponent) {
    return (
      <div
        className="relative w-20 h-[120px] rounded-xl overflow-hidden cursor-default"
        style={{ boxShadow: '0 4px 15px rgba(0,0,0,0.6)' }}
      >
        <img
          src="/assets/card_back.png"
          alt="Card Back"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      className="relative w-20 h-[120px] rounded-xl overflow-hidden cursor-pointer select-none"
      style={{
        ...getCardStyle(card.value),
        // Selected state (static inline, wins over whileHover)
        ...(isSelected ? {
          outline: '3px solid #e8c547',
          outlineOffset: '2px',
          boxShadow: '0 0 22px rgba(232,197,71,0.7), 0 0 45px rgba(232,197,71,0.3), 0 10px 28px rgba(0,0,0,0.9)',
          filter: 'brightness(1.3)',
          zIndex: 20,
        } : {
          outline: 'none',
          boxShadow: '0 4px 15px rgba(0,0,0,0.6)',
          filter: 'brightness(1)',
          zIndex: 1,
        }),
      }}
      // --- HOVER effect (only when NOT selected) ---
      whileHover={!isSelected ? {
        y: -12,
        scale: 1.08,
        zIndex: 10,
        boxShadow: '0 0 18px rgba(255,255,255,0.35), 0 8px 25px rgba(0,0,0,0.85)',
        filter: 'brightness(1.15)',
        transition: { type: 'spring', stiffness: 400, damping: 22 },
      } : {}}
      // --- SELECTED visual (Framer Motion animate) ---
      animate={isSelected ? {
        y: -18,
        scale: 1.1,
      } : {
        y: 0,
        scale: 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 350,
        damping: 22,
      }}
      whileTap={{ scale: 0.97 }}
    />
  );
}
