import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [lives, setLives] = useState(3);
  const [gameActive, setGameActive] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameHistory, setGameHistory] = useState([]);
  const [operator, setOperator] = useState('+');
  const [gameMode, setGameMode] = useState('addition');

  // Generate question based on level
  const generateQuestion = () => {
    let num1, num2, correctAnswer;
    
    switch(gameMode) {
      case 'addition':
        num1 = Math.floor(Math.random() * (5 * level)) + 1;
        num2 = Math.floor(Math.random() * (5 * level)) + 1;
        correctAnswer = num1 + num2;
        setOperator('+');
        break;
        
      case 'subtraction':
        num1 = Math.floor(Math.random() * (10 * level)) + 1;
        num2 = Math.floor(Math.random() * (5 * level)) + 1;
        if (num1 < num2) [num1, num2] = [num2, num1];
        correctAnswer = num1 - num2;
        setOperator('-');
        break;
        
      case 'multiplication':
        num1 = Math.floor(Math.random() * (4 * level)) + 1;
        num2 = Math.floor(Math.random() * (3 * level)) + 1;
        correctAnswer = num1 * num2;
        setOperator('×');
        break;
        
      case 'mixed':
        const modes = ['addition', 'subtraction', 'multiplication'];
        const randomMode = modes[Math.floor(Math.random() * modes.length)];
        setGameMode(randomMode);
        return generateQuestion();
    }
    
    setCurrentQuestion({
      num1,
      num2,
      correctAnswer,
      question: `${num1} ${operator} ${num2} = ?`
    });
    
    setUserAnswer('');
    setFeedback('');
  };

  // Start game
  const startGame = (mode = 'addition') => {
    setGameMode(mode);
    setGameActive(true);
    setScore(0);
    setLevel(1);
    setLives(3);
    setTimeLeft(30);
    generateQuestion();
  };

  // Check answer
  const checkAnswer = () => {
    if (!userAnswer.trim()) {
      setFeedback('Please enter an answer!');
      return;
    }

    const userAns = parseInt(userAnswer);
    const isCorrect = userAns === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      const points = level * 10;
      setScore(score + points);
      setFeedback(`🎉 Correct! +${points} points!`);
      
      // Add to history
      setGameHistory(prev => [{
        question: currentQuestion.question,
        userAnswer: userAns,
        correctAnswer: currentQuestion.correctAnswer,
        correct: true,
        points: points
      }, ...prev.slice(0, 9)]);
      
      // Level up every 3 correct answers
      if ((score + points) >= (level * 30)) {
        setLevel(level + 1);
        setFeedback(prev => `${prev} Level Up! 🚀`);
      }
      
      // Reset timer for correct answer
      setTimeLeft(30);
      generateQuestion();
    } else {
      setLives(lives - 1);
      setFeedback(`❌ Oops! Correct answer was ${currentQuestion.correctAnswer}`);
      
      // Add to history
      setGameHistory(prev => [{
        question: currentQuestion.question,
        userAnswer: userAns,
        correctAnswer: currentQuestion.correctAnswer,
        correct: false,
        points: 0
      }, ...prev.slice(0, 9)]);
      
      if (lives - 1 === 0) {
        endGame();
      } else {
        setTimeout(() => {
          generateQuestion();
          setFeedback('');
        }, 1500);
      }
    }
  };

  // End game
  const endGame = () => {
    setGameActive(false);
    setFeedback(`Game Over! Final Score: ${score}`);
  };

  // Timer effect
  useEffect(() => {
    let timer;
    if (gameActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setLives(prev => prev - 1);
      setFeedback('⏰ Time\'s up!');
      
      if (lives - 1 === 0) {
        endGame();
      } else {
        setTimeout(() => {
          generateQuestion();
          setTimeLeft(30);
          setFeedback('');
        }, 1500);
      }
    }
    
    return () => clearInterval(timer);
  }, [gameActive, timeLeft]);

  // Handle Enter key
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && gameActive) {
      checkAnswer();
    }
  };

  // Skip question
  const skipQuestion = () => {
    if (score >= 10) {
      setScore(score - 10);
      generateQuestion();
      setFeedback('Question skipped! -10 points');
    } else {
      setFeedback('Need at least 10 points to skip!');
    }
  };

  // Get achievement based on score
  const getAchievement = () => {
    if (score >= 500) return 'Math Wizard 🧙‍♂️';
    if (score >= 300) return 'Math Genius 🧠';
    if (score >= 200) return 'Math Star ⭐';
    if (score >= 100) return 'Math Pro 💪';
    if (score >= 50) return 'Math Beginner 🌱';
    return 'New Player 🎮';
  };

  // Get animal emoji based on level
  const getAnimalEmoji = () => {
    if (level >= 10) return '🐉';
    if (level >= 7) return '🦁';
    if (level >= 5) return '🐯';
    if (level >= 3) return '🐼';
    return '🐰';
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1>🎮 Math Adventure</h1>
          <p className="subtitle">A Fun Calculator Game for Kids!</p>
        </div>
      </header>

      <main className="main-content">
        {/* Game Dashboard */}
        <div className="dashboard">
          <div className="stats-card">
            <div className="stat">
              <div className="stat-icon">🏆</div>
              <div className="stat-info">
                <span className="stat-label">Score</span>
                <span className="stat-value">{score}</span>
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-icon">📈</div>
              <div className="stat-info">
                <span className="stat-label">Level</span>
                <span className="stat-value">{level}</span>
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-icon">❤️</div>
              <div className="stat-info">
                <span className="stat-label">Lives</span>
                <span className="stat-value">{'❤️'.repeat(lives)}</span>
              </div>
            </div>
            
            <div className="stat">
              <div className="stat-icon">⏰</div>
              <div className="stat-info">
                <span className="stat-label">Time</span>
                <span className={`stat-value ${timeLeft < 10 ? 'time-warning' : ''}`}>
                  {timeLeft}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Game Content */}
        <div className="game-container">
          {/* Game Modes */}
          {!gameActive ? (
            <div className="start-screen">
              <div className="welcome-message">
                <h2>Welcome to Math Adventure!</h2>
                <p>Choose a game mode to start playing:</p>
              </div>
              
              <div className="game-modes">
                <button 
                  className="mode-btn addition"
                  onClick={() => startGame('addition')}
                >
                  <span className="mode-icon">➕</span>
                  <span className="mode-title">Addition</span>
                  <span className="mode-desc">Add numbers together!</span>
                </button>
                
                <button 
                  className="mode-btn subtraction"
                  onClick={() => startGame('subtraction')}
                >
                  <span className="mode-icon">➖</span>
                  <span className="mode-title">Subtraction</span>
                  <span className="mode-desc">Take numbers away!</span>
                </button>
                
                <button 
                  className="mode-btn multiplication"
                  onClick={() => startGame('multiplication')}
                >
                  <span className="mode-icon">✖️</span>
                  <span className="mode-title">Multiplication</span>
                  <span className="mode-desc">Multiply numbers!</span>
                </button>
                
                <button 
                  className="mode-btn mixed"
                  onClick={() => startGame('mixed')}
                >
                  <span className="mode-icon">🎲</span>
                  <span className="mode-title">Mixed Mode</span>
                  <span className="mode-desc">All operations mixed!</span>
                </button>
              </div>
              
              <div className="instructions">
                <h3>How to Play:</h3>
                <ul>
                  <li>🎯 Solve math problems correctly to earn points</li>
                  <li>❤️ You have 3 lives - lose them all and game over!</li>
                  <li>⏰ Answer before the timer runs out</li>
                  <li>🚀 Level up every 30 points</li>
                  <li>🏆 Try to beat your high score!</li>
                </ul>
              </div>
            </div>
          ) : (
            /* Game Play Area */
            <div className="game-play">
              <div className="game-info">
                <div className="mode-badge">
                  <span className="badge-icon">
                    {gameMode === 'addition' ? '➕' : 
                     gameMode === 'subtraction' ? '➖' : 
                     gameMode === 'multiplication' ? '✖️' : '🎲'}
                  </span>
                  <span className="badge-text">
                    {gameMode.charAt(0).toUpperCase() + gameMode.slice(1)} Mode
                  </span>
                </div>
                
                <div className="animal-helper">
                  <span className="animal-emoji">{getAnimalEmoji()}</span>
                  <span className="animal-text">
                    Level {level} {getAnimalEmoji()} Helper
                  </span>
                </div>
              </div>
              
              {/* Question Card */}
              <div className="question-card">
                <div className="question-header">
                  <h3>Solve This Problem:</h3>
                  <span className="question-points">+{level * 10} points</span>
                </div>
                
                {currentQuestion && (
                  <div className="question-display">
                    <div className="numbers-display">
                      <span className="number-bubble">{currentQuestion.num1}</span>
                      <span className="operator-bubble">{operator}</span>
                      <span className="number-bubble">{currentQuestion.num2}</span>
                      <span className="equals-bubble">=</span>
                      <span className="question-mark">?</span>
                    </div>
                    
                    <div className="answer-input">
                      <input
                        type="number"
                        value={userAnswer}
                        onChange={(e) => setUserAnswer(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type your answer..."
                        className="answer-field"
                        autoFocus
                      />
                      <button 
                        className="submit-btn"
                        onClick={checkAnswer}
                      >
                        Check Answer
                      </button>
                    </div>
                    
                    <div className="action-buttons">
                      <button 
                        className="skip-btn"
                        onClick={skipQuestion}
                        disabled={score < 10}
                      >
                        ⏩ Skip (-10 points)
                      </button>
                      
                      <button 
                        className="hint-btn"
                        onClick={() => {
                          const hint = `Hint: It's between ${currentQuestion.correctAnswer - 5} and ${currentQuestion.correctAnswer + 5}`;
                          setFeedback(hint);
                        }}
                      >
                        💡 Get Hint
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Feedback */}
                {feedback && (
                  <div className={`feedback ${feedback.includes('❌') || feedback.includes('Oops') ? 'error' : 'success'}`}>
                    {feedback}
                  </div>
                )}
              </div>
              
              {/* Achievement */}
              <div className="achievement-card">
                <div className="achievement-header">
                  <span className="achievement-icon">🏅</span>
                  <span className="achievement-title">Current Achievement</span>
                </div>
                <div className="achievement-content">
                  <span className="achievement-name">{getAchievement()}</span>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${Math.min((score % 100) / 100 * 100, 100)}%` }}
                    ></div>
                  </div>
                  <span className="achievement-next">
                    Next: {score < 50 ? 'Math Beginner 🌱' : 
                          score < 100 ? 'Math Pro 💪' : 
                          score < 200 ? 'Math Star ⭐' : 
                          score < 300 ? 'Math Genius 🧠' : 'Math Wizard 🧙‍♂️'}
                  </span>
                </div>
              </div>
            </div>
          )}
          
          {/* Game History */}
          {gameHistory.length > 0 && (
            <div className="history-section">
              <h3>Recent Answers</h3>
              <div className="history-list">
                {gameHistory.map((item, index) => (
                  <div key={index} className={`history-item ${item.correct ? 'correct' : 'incorrect'}`}>
                    <div className="history-question">{item.question}</div>
                    <div className="history-answer">
                      Your answer: {item.userAnswer}
                      {!item.correct && (
                        <span className="correct-answer"> (Correct: {item.correctAnswer})</span>
                      )}
                    </div>
                    <div className="history-points">
                      {item.correct ? `+${item.points} points` : '0 points'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Game Controls */}
          <div className="game-controls">
            {gameActive ? (
              <button 
                className="quit-btn"
                onClick={endGame}
              >
                🏁 End Game
              </button>
            ) : gameHistory.length > 0 ? (
              <button 
                className="play-again-btn"
                onClick={() => startGame(gameMode)}
              >
                🔄 Play Again
              </button>
            ) : null}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <p>Made with ❤️ for Kids Learning Math</p>
          <div className="footer-info">
            <span>Tip: Press Enter to submit your answer!</span>
            <span>Perfect for ages 6-12</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;