const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to SQLite database
const db = new sqlite3.Database("./bugbounty.db", (err) => {
  if (err) {
    console.error("Database connection failed:", err.message);
  } else {
    console.log("Connected to SQLite database.");
  }
});

// Create tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS leaderboard (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      score INTEGER NOT NULL,
      difficulty TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// Challenge data
const challenges = {
  Easy: {
    title: "Fix the Addition Function",
    time: 300,
    description:
      "The function should return the sum of two numbers, but there is a bug.",
    code: `function add(a, b) {
  return a - b;
}

console.log(add(5, 3));`,
    hint: "Look carefully at the operator used in the return statement.",
  },

  Medium: {
    title: "Fix the Even Number Checker",
    time: 180,
    description: "The function should return true if a number is even.",
    code: `function isEven(num) {
  if (num % 2 = 0) {
    return true;
  }
  return false;
}

console.log(isEven(4));`,
    hint: "Check the operator used inside the if condition.",
  },

  Hard: {
    title: "Fix the Array Maximum Finder",
    time: 120,
    description:
      "The function should return the largest number in the array.",
    code: `function findMax(arr) {
  let max = 0;

  for (let i = 0; i <= arr.length; i++) {
    if (arr[i] < max) {
      max = arr[i];
    }
  }

  return max;
}

console.log(findMax([4, 9, 2, 7]));`,
    hint: "Check the loop condition and comparison logic.",
  },
};

// TEST API
app.get("/", (req, res) => {
  res.json({
    message: "Bug Bounty Arena API is running! 🐛",
  });
});

// GET all challenges
app.get("/api/challenges", (req, res) => {
  res.json(challenges);
});

// GET leaderboard
app.get("/api/leaderboard", (req, res) => {
  db.all(
    "SELECT * FROM leaderboard ORDER BY score DESC, created_at ASC",
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          error: err.message,
        });
      }

      res.json(rows);
    }
  );
});

// POST score to leaderboard
app.post("/api/leaderboard", (req, res) => {
  const { name, score, difficulty } = req.body;

  if (!name || score === undefined || !difficulty) {
    return res.status(400).json({
      error: "Name, score and difficulty are required.",
    });
  }

  db.run(
    "INSERT INTO leaderboard (name, score, difficulty) VALUES (?, ?, ?)",
    [name, score, difficulty],
    function (err) {
      if (err) {
        return res.status(500).json({
          error: err.message,
        });
      }

      res.status(201).json({
        message: "Score added successfully!",
        id: this.lastID,
      });
    }
  );
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});