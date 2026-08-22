import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [challenges, setChallenges] = useState({});
  const [selectedDifficulty, setSelectedDifficulty] = useState("Easy");
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [usedHint, setUsedHint] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [playerName, setPlayerName] = useState("");
  const [leaderboard, setLeaderboard] = useState([]);
  const [completedChallenges, setCompletedChallenges] = useState([]);
  const [practiceMode, setPracticeMode] = useState(false);

  // Fetch challenges
  useEffect(() => {
    fetch("http://localhost:5000/api/challenges")
      .then((response) => response.json())
      .then((data) => {
        setChallenges(data);
        setCode(data.Easy.code);
        setTimeLeft(data.Easy.time);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching challenges:", error);
        setLoading(false);
      });
  }, []);

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/leaderboard");

      const data = await response.json();
      setLeaderboard(data);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    }
  };

  // Load leaderboard when app opens
  useEffect(() => {
    fetchLeaderboard();
  }, []);

  // Change difficulty
  const changeDifficulty = (difficulty) => {
    if (!challenges[difficulty]) return;

    setSelectedDifficulty(difficulty);
    setCode(challenges[difficulty].code);
    setTimeLeft(challenges[difficulty].time);
    setShowHint(false);
    setUsedHint(false);
    setPracticeMode(false);
  };

  // Show or hide hint
  const handleHint = () => {
    if (!showHint) {
      setUsedHint(true);
    }

    setShowHint(!showHint);
  };

  // Submit solution
  const handleSubmit = async () => {
    // Prevent duplicate submission
    if (completedChallenges.includes(selectedDifficulty)) {
      alert("🎉 You already completed this challenge!");
      return;
    }

    let isCorrect = false;

    if (selectedDifficulty === "Easy") {
      isCorrect = code.includes("return a + b");
    }

    if (selectedDifficulty === "Medium") {
      isCorrect =
        code.includes("num % 2 === 0") || code.includes("num % 2 == 0");
    }

    if (selectedDifficulty === "Hard") {
      isCorrect =
        code.includes("i < arr.length") && code.includes("arr[i] > max");
    }

    if (!isCorrect) {
      alert("❌ Not quite! The bug is still present. Try again.");
      return;
    }

    if (!playerName.trim()) {
      alert("Please enter your name before submitting!");
      return;
    }

    let finalScore = 100 + Math.floor(timeLeft / 5);

    if (usedHint) {
      finalScore -= 20;
    }

    // PRACTICE MODE
    if (practiceMode) {
      alert("🎯 Correct! Practice completed — no leaderboard score added.");

      setCompletedChallenges((previous) => [...previous, selectedDifficulty]);

      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/leaderboard", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: playerName,
          score: finalScore,
          difficulty: selectedDifficulty,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Failed to save score.");
        return;
      }

      // Update total score
      setScore((previousScore) => previousScore + finalScore);

      // Mark challenge as completed
      setCompletedChallenges((previous) => [...previous, selectedDifficulty]);

      // Refresh leaderboard
      fetchLeaderboard();

      alert(`✅ Correct! You earned ${finalScore} points.`);
    } catch (error) {
      console.error("Error submitting score:", error);
      alert("Could not connect to the server.");
    }
  };

  const resetChallenge = () => {
    setCode(challenges[selectedDifficulty].code);
    setTimeLeft(challenges[selectedDifficulty].time);
    setShowHint(false);
    setUsedHint(false);

    setPracticeMode(true);

    setCompletedChallenges((previous) =>
      previous.filter((difficulty) => difficulty !== selectedDifficulty),
    );
  };

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => previousTime - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Format timer
  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds,
    ).padStart(2, "0")}`;
  };

  if (loading) {
    return <div className="loading">Loading challenges... 🐛</div>;
  }

  const challenge = challenges[selectedDifficulty];

  if (!challenge) {
    return <div className="loading">Unable to load challenge.</div>;
  }
  const playerScores = leaderboard.reduce((scores, player) => {
    if (!scores[player.name]) {
      scores[player.name] = 0;
    }

    scores[player.name] += player.score;

    return scores;
  }, {});

  const sortedLeaderboard = Object.entries(playerScores)
    .map(([name, totalScore]) => ({
      name,
      totalScore,
    }))
    .sort((a, b) => b.totalScore - a.totalScore);

  return (
    <div className="app">
      <header>
        <div className="logo">🐛 Bug Bounty Arena</div>
        <div className="score">🏆 Score: {score}</div>
      </header>

      <main>
        <section className="hero">
          <h1>Find the Bug. Fix the Code. Beat the Clock.</h1>

          <p>
            Test your debugging skills with web development and DSA challenges.
          </p>
        </section>

        <div className="player-section">
          <input
            type="text"
            placeholder="Enter your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
          />
        </div>

        <div className="difficulty-section">
          <h3>Select Difficulty</h3>
          <p className="progress-text">
            🔥 Progress: {completedChallenges.length} / 3 Challenges Completed
          </p>
          {completedChallenges.length === 3 && (
            <div className="completion-message">
              🏆 Congratulations! You completed all challenges! 🎉
            </div>
          )}

          <div className="difficulty-buttons">
            {["Easy", "Medium", "Hard"].map((difficulty) => (
              <button
                key={difficulty}
                className={selectedDifficulty === difficulty ? "active" : ""}
                onClick={() => changeDifficulty(difficulty)}
              >
                {difficulty}
                {completedChallenges.includes(difficulty) && " ✅"}
              </button>
            ))}
          </div>
        </div>

        <section className="game-area">
          <div className="challenge-panel">
            <h2>{challenge.title}</h2>

            <p>{challenge.description}</p>

            <div className="timer">
              ⏱️ Time Remaining: {formatTime(timeLeft)}
            </div>

            <button className="hint-btn" onClick={handleHint}>
              💡 {showHint ? "Hide Hint" : "Show Hint"}
            </button>

            {showHint && <p className="hint">💡 {challenge.hint}</p>}
          </div>

          <div className="editor-panel">
            <h3>Code Editor</h3>

            <textarea value={code} onChange={(e) => setCode(e.target.value)} />

            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={completedChallenges.includes(selectedDifficulty)}
            >
              {completedChallenges.includes(selectedDifficulty)
                ? "✅ Challenge Completed"
                : "🚀 Submit Solution"}
            </button>

            {completedChallenges.includes(selectedDifficulty) && (
              <button className="play-again-btn" onClick={resetChallenge}>
                🔄 Play Again
              </button>
            )}
          </div>
        </section>

        {/* LEADERBOARD */}
        <section className="leaderboard-section">
          <h2>🏆 Leaderboard</h2>

          {sortedLeaderboard.length === 0 ? (
            <p className="empty-leaderboard">
              No scores yet. Be the first challenger! 🚀
            </p>
          ) : (
            <div className="leaderboard-table">
              <div className="leaderboard-header">
                <span>Rank</span>
                <span>Player</span>
                <span>Total Score</span>
              </div>

              {sortedLeaderboard.map((player, index) => (
                <div className="leaderboard-row" key={player.name}>
                  <span>
                    {index === 0
                      ? "🥇"
                      : index === 1
                        ? "🥈"
                        : index === 2
                          ? "🥉"
                          : `#${index + 1}`}
                  </span>

                  <span>{player.name}</span>

                  <span className="leaderboard-score">{player.totalScore}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
