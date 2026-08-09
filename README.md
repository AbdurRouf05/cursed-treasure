# The Curse - Game Design Document (GDD)

## 1. Ikhtisar Game (Game Overview)
**The Curse** adalah game kartu online multiplayer ber-genre *climbing/ladder* (seperti Capsa Banting atau President) yang dikombinasikan dengan efek/kemampuan magis dari setiap kartu. Game ini menuntut strategi pemain untuk menghabiskan kartu di tangan secepat mungkin, sambil menyabotase lawan menggunakan kekuatan (ability) kartu.

- **Platform**: Web Browser (Desktop & Mobile)
- **Genre**: Multiplayer Card Game
- **Mode**: Online Multiplayer (2 Pemain, dapat dikembangkan lebih lanjut)

---

## 2. Mekanik Inti (Core Gameplay Loop)
- **Tujuan Utama**: Menjadi pemain pertama yang menghabiskan seluruh kartu di tangan.
- **Komposisi Deck**: 50 kartu. Terdiri dari angka 1 hingga 10, masing-masing angka memiliki 5 salinan.
- **Pembagian Kartu**: Kartu diacak dan dibagikan secara merata kepada seluruh pemain (contoh: 2 pemain masing-masing mendapat 25 kartu). Sisa kartu yang tidak bisa dibagi rata akan disisihkan.
- **Aturan Membuang Kartu**:
  1. Pemain dapat mengeluarkan **1 atau lebih kartu** sekaligus asalkan **angkanya sama**.
  2. Kartu yang dikeluarkan harus memiliki angka yang **sama atau lebih tinggi** dari kartu teratas di *Discard Pile* (tumpukan buangan).
  3. **Hukuman**: Jika pemain tidak bisa (atau tidak mau) mengeluarkan kartu yang lebih tinggi, pemain tersebut **wajib mengambil seluruh kartu** yang ada di *Discard Pile* dan gilirannya berakhir.

---

## 3. Kemampuan Kartu (Card Abilities)
Setiap angka pada kartu (1-10) memiliki fungsi atau kutukan magis (*The Curse*) yang langsung aktif ketika dimainkan:

| Angka Kartu | Nama Efek | Deskripsi Kemampuan |
| :---: | :--- | :--- |
| **1** | **The Almighty** | Bisa mengalahkan kartu apa pun tanpa memedulikan aturan angka. (Value dihitung tak terhingga). |
| **2** | **Time Skip** | *Skip turn.* Melewati giliran pemain berikutnya. |
| **3** | **Soul Swap** | Menukar seluruh kartu di tangan dengan pemain lain. |
| **4** | **Chaos Draw** | Pemain berikutnya dipaksa harus mengeluarkan kartu secara acak dari tangannya/deck. |
| **5** | **The Interrupter**| Bisa di-*interrupt* (dimainkan di luar giliran) khusus untuk menimpa kartu lawan yang nilainya di bawah 5. |
| **6** | **Curse of Gravity**| Membalikkan aturan. Pemain berikutnya **harus mengeluarkan kartu yang lebih rendah** nilainya, bukan lebih tinggi. |
| **7** | **Vanilla** | Tidak memiliki efek khusus. |
| **8** | **The Mimic** | Meniru efek dan angka dari kartu yang berada tepat di bawahnya (di dalam *Discard Pile*). |
| **9** | **The Annihilator**| Menghancurkan (menghapus) seluruh kartu yang ada di *Discard Pile* saat ini. |
| **10** | **Vanilla** | Tidak memiliki efek khusus. |

---

## 4. Estetika dan Antarmuka (Art & UI)
- **Tema Visual**: *Dark Fantasy / Magical*. Membawakan nuansa gelap, misterius, dengan aksen sihir.
- **Palet Warna**: 
  - *Background*: Ungu Gelap kehitaman (`#0f0a18`)
  - *Cards*: Hitam pekat dengan border ungu/emas.
  - *Accent/Highlight*: Ungu Neon (`#9d4edd`) dan Merah darah (`#e63946`) untuk aksi destruktif.
- **Animasi**: Kartu akan melayang (*hover*) saat dipilih, dan memiliki pergerakan rotasi dinamis saat dilempar ke tengah arena.

---

## 5. Ringkasan Perencanaan Teknis (Tech Stack)

### Arsitektur
Proyek ini menggunakan pemisahan yang mulus antara *Game Logic* (Aturan) dan *Game Client* (Visual).

- **Game Engine & Multiplayer Sync**: **[Boardgame.io](https://boardgame.io/)**
  - Mengurus *State Management* (Data deck, tangan pemain, tumpukan buangan).
  - Menangani *Turn-based System* (Giliran pemain).
  - Menyediakan server Node.js otomatis dengan Socket.io untuk multiplayer online real-time.
- **Front-End / UI**: **React.js + Vite**
  - Komponen terstruktur untuk *Lobby*, *GameBoard*, dan *Card*.
- **Styling**: **TailwindCSS v4**
  - Menggunakan konfigurasi CSS *utility-first* untuk mempercepat pembuatan antarmuka responsif dengan variabel CSS khusus (*Dark Theme*).
- **Animasi**: **Framer Motion**
  - Digunakan untuk interaksi *drag-and-drop* maya, seleksi kartu yang membesar (*scale up*), dan animasi tumpukan kartu buangan (*discard pile*).

### Struktur File Utama
- `src/game/Game.js`: Tempat seluruh aturan main (GDD poin 2 & 3) direpresentasikan ke dalam kode JavaScript murni.
- `src/App.jsx`: Komponen penghubung antara Server Boardgame.io dan visual React, serta sistem lobi (memasukkan Match ID).
- `src/GameBoard.jsx`: Arena visual tempat interaksi membuang dan mengambil kartu terjadi.
- `server.js`: Script backend untuk menjalankan WebSocket server.
