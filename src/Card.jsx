import React from 'react';

// All cards are now loaded from their individually trimmed files
// card_val_1.png to card_val_10.png
function getCardStyle(value) {
  return {
    backgroundImage: `url(/assets/card_val_${value}.png)`,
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
          background: 'linear-gradient(145deg, #1a1208 0%, #0f0b05 100%)',
          border: '2px solid #7a5c2e',
          boxShadow: '0 4px 15px rgba(0,0,0,0.6)',
        }}
      >
        <div className="absolute inset-2 rounded border border-[#7a5c2e] border-opacity-30">
          <div className="w-full h-full opacity-10"
            style={{
              backgroundImage: `repeating-linear-gradient(45deg, #b8941a 0, #b8941a 1px, transparent 0, transparent 50%)`,
              backgroundSize: '8px 8px'
            }}
          />
        </div>
        <div className="absolute inset-0 flex items-center justify-center opacity-20">
          <span className="text-3xl font-bold text-[#b8941a] font-title">?</span>
        </div>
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
