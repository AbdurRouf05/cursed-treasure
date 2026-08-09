import React from 'react';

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
  const filename = cardImageMap[value] || 'Netral_10.png'; // Fallback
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
        style={{
          boxShadow: '0 4px 15px rgba(0,0,0,0.6)',
        }}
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
    <div
      onClick={onClick}
      className="relative w-20 h-[120px] rounded-xl overflow-hidden cursor-pointer select-none"
      style={{
        ...getCardStyle(card.value),
        outline: isSelected ? '3px solid #e8c547' : 'none',
        outlineOffset: '2px',
        transform: isSelected ? 'translateY(-18px) scale(1.08)' : 'translateY(0) scale(1)',
        transition: 'transform 0.2s ease, outline 0.1s ease',
        boxShadow: isSelected
          ? '0 0 20px rgba(232, 197, 71, 0.6), 0 0 40px rgba(232, 197, 71, 0.3), 0 8px 25px rgba(0,0,0,0.8)'
          : '0 4px 15px rgba(0,0,0,0.6)',
        filter: isSelected ? 'brightness(1.25)' : 'brightness(1)',
      }}
    />
  );
}
