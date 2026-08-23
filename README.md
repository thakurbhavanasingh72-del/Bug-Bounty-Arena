# 🐛 Bug Bounty Arena

An interactive debugging game where players find bugs, fix code, race against the clock, and compete on a leaderboard. 🏆

## 🚀 Features

- 🎯 Three difficulty levels: Easy, Medium, and Hard
- 🐛 Interactive code debugging challenges
- ⏱️ Countdown timer for every challenge
- 💡 Hint system
- 🏆 Dynamic scoring system
- 👤 Player name input
- 🔒 Prevents duplicate challenge submissions
- 🔄 Play Again / Practice Mode
- 📊 Live leaderboard
- 🗄️ Backend API with database integration

## 🛠️ Tech Stack

### Frontend
- React
- Vite
- CSS
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- SQLite

## 🎮 How It Works

1. Enter your name.
2. Select a difficulty level.
3. Analyze the buggy code.
4. Fix the bug inside the code editor.
5. Submit your solution before time runs out.
6. Earn points based on the remaining time.
7. Check your position on the leaderboard! 🏆

## 📂 Project Structure

```text
Bug-Bounty-Arena/
│
├── client/                 # React frontend
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── server/                 # Backend server
│   ├── server.js
│   ├── bugbounty.db
│   └── package.json
│
├── .gitignore
├── package.json
└── README.md
