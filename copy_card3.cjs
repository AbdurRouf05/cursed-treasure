const fs = require('fs');
const path = require('path');

const src = 'C:\\Users\\Dimdim\\.gemini\\antigravity-ide\\brain\\b7ebc613-e727-47ad-a284-1d091d5ce9a8\\card_val_3_soul_swap_1786284293748.png';
const dst = path.join(__dirname, 'public', 'assets', 'card_val_3.png');

fs.copyFileSync(src, dst);
console.log('Copied to:', dst);
