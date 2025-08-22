import { useState, useEffect, useCallback } from 'react';

interface TimedChallengeProps {
  setCurrentView: (view: string) => void;
}

export function TimedChallenge({ setCurrentView }: TimedChallengeProps) {
  const [_gameMode, setGameMode] = useState('');
  const [timeLimit, setTimeLimit] = useState(60);
  const [gameStarted, setGameStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [gameCompleted, setGameCompleted] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [challengeQuestions, setChallengeQuestions] = useState<any[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(false);

  // Note: Database operations disabled for demo mode
  // const saveChallengeResult = useMutation(api.challenges.saveChallengeResult);
  // const bestScores = useQuery(api.challenges.getBestScoresByMode);
  // const challengeStats = useQuery(api.challenges.getChallengeStats);

  const gameModes = [
    { id: 'lightning', name: 'Lightning Round', time: 30, icon: '⚡', description: '30 seconds of rapid-fire questions' },
    { id: 'sprint', name: 'Knowledge Sprint', time: 60, icon: '🏃‍♂️', description: '1 minute challenge' },
    { id: 'marathon', name: 'Brain Marathon', time: 120, icon: '🏃‍♀️', description: '2 minutes of intense focus' },
    { id: 'blitz', name: 'Quiz Blitz', time: 180, icon: '💨', description: '3 minutes ultimate test' }
  ];

  const sampleQuestions = [
    { question: "What is 15 × 8?", options: ["120", "125", "115", "130"], correct: "120" },
    { question: "Capital of Japan?", options: ["Seoul", "Tokyo", "Beijing", "Bangkok"], correct: "Tokyo" },
    { question: "H2O is?", options: ["Hydrogen", "Water", "Oxygen", "Helium"], correct: "Water" },
    { question: "2³ = ?", options: ["6", "8", "9", "12"], correct: "8" },
    { question: "Largest planet?", options: ["Saturn", "Jupiter", "Neptune", "Earth"], correct: "Jupiter" },
    { question: "Speed of light?", options: ["300,000 km/s", "150,000 km/s", "450,000 km/s", "200,000 km/s"], correct: "300,000 km/s" },
    { question: "Who wrote Romeo and Juliet?", options: ["Dickens", "Shakespeare", "Austen", "Wilde"], correct: "Shakespeare" },
    { question: "What is 144 ÷ 12?", options: ["11", "12", "13", "14"], correct: "12" }
  ];

  const handleGameComplete = useCallback(async () => {
    setGameCompleted(true);
    
    const questionsAnswered = currentQuestion + 1;
    const _accuracy = Math.round((score / questionsAnswered) * 100);
    const _questionsPerMinute = Math.round(questionsAnswered / ((timeLimit - timeLeft) / 60));

    // Note: Challenge result saving disabled for demo mode
    // In production, you would save challenge results to database here
  }, [currentQuestion, score, timeLimit, timeLeft]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (gameStarted && timeLeft > 0 && !gameCompleted) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0) {
      void handleGameComplete();
    }
    return () => clearTimeout(timer);
  }, [gameStarted, timeLeft, gameCompleted, handleGameComplete]);

  const startGame = async (mode: string) => {
    const selectedMode = gameModes.find(m => m.id === mode);
    if (!selectedMode) return;

    setIsLoadingQuestions(true);

    try {
      const response = await fetch('http://localhost:5000/api/challenge-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mode: mode,
          question_count: 20
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.questions && data.questions.length > 0) {
        setChallengeQuestions(data.questions);
      } else {
        setChallengeQuestions(sampleQuestions);
      }

      setGameMode(mode);
      setTimeLimit(selectedMode.time);
      setTimeLeft(selectedMode.time);
      setGameStarted(true);
      setCurrentQuestion(0);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setGameCompleted(false);
      setSelectedAnswer('');
    } catch (error) {
      console.error('Error loading challenge questions:', error);
      setChallengeQuestions(sampleQuestions);
      setGameMode(mode);
      setTimeLimit(selectedMode.time);
      setTimeLeft(selectedMode.time);
      setGameStarted(true);
      setCurrentQuestion(0);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setGameCompleted(false);
      setSelectedAnswer('');
    } finally {
      setIsLoadingQuestions(false);
    }
  };

  const handleAnswer = (answer: string) => {
    const correct = challengeQuestions[currentQuestion].correct === answer;
    if (correct) {
      setScore(score + 1);
      setStreak(streak + 1);
      setBestStreak(Math.max(bestStreak, streak + 1));
    } else {
      setStreak(0);
    }

    setTimeout(() => {
      if (currentQuestion + 1 < challengeQuestions.length) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer('');
      } else {
        void handleGameComplete();
      }
    }, 500);

    setSelectedAnswer(answer);
  };

  const resetGame = () => {
    setGameStarted(false);
    setGameCompleted(false);
    setGameMode('');
    setCurrentQuestion(0);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setSelectedAnswer('');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (gameCompleted) {
    const accuracy = Math.round((score / (currentQuestion + 1)) * 100);
    const questionsPerMinute = Math.round((currentQuestion + 1) / ((timeLimit - timeLeft) / 60));

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-2xl">
              ⚡
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Challenge Complete!</h2>
              <p className="text-purple-200">Lightning fast results</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
          >
            ← Back to Galaxy
          </button>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 text-center">
          <div className="text-6xl mb-4">🏆</div>
          <h3 className="text-3xl font-bold text-white mb-4">Challenge Complete!</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-3xl mb-2">🎯</div>
              <p className="text-white/70 text-sm">Score</p>
              <p className="text-white text-2xl font-bold">{score}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-3xl mb-2">📊</div>
              <p className="text-white/70 text-sm">Accuracy</p>
              <p className="text-white text-2xl font-bold">{accuracy}%</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-3xl mb-2">🔥</div>
              <p className="text-white/70 text-sm">Best Streak</p>
              <p className="text-white text-2xl font-bold">{bestStreak}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-3xl mb-2">⚡</div>
              <p className="text-white/70 text-sm">Speed</p>
              <p className="text-white text-2xl font-bold">{questionsPerMinute}/min</p>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={resetGame}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg text-white font-medium transition-colors"
            >
              Play Again ⚡
            </button>
            <button
              onClick={() => setCurrentView('dashboard')}
              className="px-6 py-3 bg-white/20 hover:bg-white/30 rounded-lg text-white font-medium transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (gameStarted && challengeQuestions.length > 0) {
    const question = challengeQuestions[currentQuestion];
    const progress = ((currentQuestion + 1) / challengeQuestions.length) * 100;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-2xl">
              ⚡
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Timed Challenge</h2>
              <p className="text-purple-200">Question {currentQuestion + 1}</p>
            </div>
          </div>
          <button
            onClick={resetGame}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
          >
            Exit Challenge
          </button>
        </div>

        {/* Game Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
            <div className="text-2xl mb-1">⏰</div>
            <p className="text-white/70 text-xs">Time Left</p>
            <p className={`text-xl font-bold ${timeLeft <= 10 ? 'text-red-400' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
            <div className="text-2xl mb-1">🎯</div>
            <p className="text-white/70 text-xs">Score</p>
            <p className="text-white text-xl font-bold">{score}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
            <div className="text-2xl mb-1">🔥</div>
            <p className="text-white/70 text-xs">Streak</p>
            <p className="text-white text-xl font-bold">{streak}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center">
            <div className="text-2xl mb-1">📊</div>
            <p className="text-white/70 text-xs">Progress</p>
            <p className="text-white text-xl font-bold">{Math.round(progress)}%</p>
          </div>
        </div>

        {/* Question */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20">
          <h3 className="text-white text-2xl font-bold mb-6 text-center">{question.question}</h3>
          
          <div className="grid grid-cols-2 gap-4">
            {question.options.map((option: string, index: number) => (
              <button
                key={index}
                onClick={() => handleAnswer(option)}
                className={`p-4 rounded-lg text-center transition-all transform hover:scale-105 border-2 ${
                  selectedAnswer === option
                    ? selectedAnswer === question.correct
                      ? 'bg-green-500/30 border-green-400 text-white'
                      : 'bg-red-500/30 border-red-400 text-white'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
                disabled={selectedAnswer !== ''}
              >
                <div className="text-lg font-bold mb-2">{String.fromCharCode(65 + index)}</div>
                <div className="text-sm">{option}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-2xl">
            ⚡
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Timed Challenge</h2>
            <p className="text-purple-200">Test your knowledge under pressure</p>
          </div>
        </div>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
        >
          ← Back to Galaxy
        </button>
      </div>

      {/* Game Mode Selection */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold mb-6">⚡ Choose Your Challenge</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gameModes.map(mode => (
            <button
              key={mode.id}
              onClick={() => { void startGame(mode.id); }}
              disabled={isLoadingQuestions}
              className="p-6 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl border border-white/20 transition-all transform hover:scale-105 text-left"
            >
              <div className="flex items-center space-x-4">
                <div className="text-4xl">{mode.icon}</div>
                <div className="flex-1">
                  <h4 className="text-white font-bold text-lg">{mode.name}</h4>
                  <p className="text-white/70 text-sm mb-2">{mode.description}</p>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-1 bg-purple-500/30 rounded text-white text-xs">
                      {mode.time}s
                    </span>
                    <span className="text-white/50 text-xs">• Multiple Choice</span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h3 className="text-white font-bold mb-4">🏆 Your Best Scores</h3>
          <div className="space-y-3">
            <div className="text-center py-4">
              <p className="text-white/50 text-sm">Score tracking disabled in demo mode</p>
              <p className="text-white/30 text-xs">In production, your best scores would appear here</p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h3 className="text-white font-bold mb-4">📊 Challenge Stats</h3>
          <div className="space-y-4">
            <div className="text-center py-4">
              <p className="text-white/50 text-sm">Stats tracking disabled in demo mode</p>
              <p className="text-white/30 text-xs">In production, your challenge statistics would appear here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold mb-4">💡 Pro Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start space-x-3">
            <div className="text-2xl">🎯</div>
            <div>
              <p className="text-white text-sm font-medium">Stay Focused</p>
              <p className="text-white/70 text-xs">Don't overthink - trust your first instinct</p>
            </div>
          </div>
          <div className="flex items-start space-x-3">
            <div className="text-2xl">⚡</div>
            <div>
              <p className="text-white text-sm font-medium">Speed Matters</p>
              <p className="text-white/70 text-xs">Quick decisions lead to higher scores</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
