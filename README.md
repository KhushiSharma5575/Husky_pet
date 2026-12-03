# 🐾 Husky: A Virtual Pet That Lives on Your Desktop

A tiny, mischievous Siberian Husky puppy who sits on your Windows desktop while you work. He gets hungry, sleepy, lonely and messy, pulls naughty tricks, and panics dramatically when your laptop battery runs low.


<img width="635" height="884" alt="image" src="https://github.com/user-attachments/assets/45280014-844b-4889-a0e6-ce9e80851526" />
<img width="588" height="642" alt="image" src="https://github.com/user-attachments/assets/d8f2f418-3bce-4fb5-8cd5-c318bb13326c" />



## ✨ Features

**A pet that lives on your screen**
- Transparent, frameless, always-on-top window: you only see the puppy
- Clicks pass through everywhere except the puppy, so he never blocks your work
- Drag him anywhere on screen; he remembers where you left him

**Care system**
- Four meters: **Hunger, Happiness, Energy, Cleanliness** (0–100)
- **Feed, Play, Pet, Groom, Sleep**, each with its own animation (food bowl, bouncing ball, brush and soap bubbles, floating Zzz)
- Stats drift over time and drive his mood: hungry, sleepy, lonely, happy or over the moon
- Progress is saved locally; time keeps passing while he's closed (gently)

**Personality**
- Blinks, glances around, wags his tail and twitches his ears
- Naughty tricks on his own: steals socks, howls, shreds paper, ignores you, and gets the **zoomies** (he actually runs across your screen)
- Speech bubbles with dramatic commentary

**Battery watchdog** 🔋
- Reads your real laptop battery
- At 20% or below (unplugged) he gets worried and tells you to plug in
- Celebrates when you connect the charger

**Achievements** 🏆
- First Meal · Good Boy · Best Friends · Squeaky Clean · Sweet Dreams · Sock Thief

## 🛠️ Tech Stack

| Area | Tech |
|---|---|
| Desktop shell | Electron (transparent, always-on-top window) |
| UI | React + TypeScript |
| Styling | Tailwind CSS |
| Animation | Framer Motion + CSS keyframes |
| Icons | Lucide |
| Character | Hand-built layered SVG |
| Persistence | localStorage |
| Build | Vite |

## 🚀 Getting Started

**Requirements:** [Node.js](https://nodejs.org/) 18 or newer. No admin rights needed.

```bash
# 1. Install dependencies
npm install

# 2. Build and launch the pet
npm start


