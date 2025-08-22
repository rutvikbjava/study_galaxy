import { useState } from 'react';

interface PracticeTestsProps {
  setCurrentView: (view: string) => void;
}

export function PracticeTests({ setCurrentView }: PracticeTestsProps) {
  const [selectedSubject, setSelectedSubject] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [testStarted, setTestStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [score, setScore] = useState(0);
  const [testCompleted, setTestCompleted] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [questions, setQuestions] = useState<any[]>([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);

  // Note: Database operations disabled for demo mode
  // const saveTestResult = useMutation(api.tests.saveTestResult);
  // const bestScores = useQuery(api.tests.getBestScores);
  // const _recentResults = useQuery(api.tests.getTestResultsBySubject, selectedSubject ? { subject: selectedSubject } : {});

  const subjects = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 
    'Literature', 'Computer Science', 'Economics', 'Psychology', 'Geography'
  ];

  const sampleQuestions = [
    {
      question: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correct: "Paris"
    },
    {
      question: "Which planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correct: "Mars"
    },
    {
      question: "What is 2 + 2?",
      options: ["3", "4", "5", "6"],
      correct: "4"
    },
    {
      question: "Who wrote Romeo and Juliet?",
      options: ["Dickens", "Shakespeare", "Austen", "Wilde"],
      correct: "Shakespeare"
    },
    {
      question: "What is the largest ocean?",
      options: ["Atlantic", "Pacific", "Indian", "Arctic"],
      correct: "Pacific"
    }
  ];

  const handleStartTest = async () => {
    if (!selectedSubject) return;

    setIsGeneratingQuestions(true);

    try {
      const response = await fetch('http://localhost:5000/api/generate-test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: selectedSubject,
          difficulty: difficulty,
          question_count: questionCount
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.questions && data.questions.length > 0) {
        setQuestions(data.questions);
        setTestStarted(true);
        setCurrentQuestion(0);
        setScore(0);
        setTestCompleted(false);
        setStartTime(Date.now());
      } else {
        // Fallback to sample questions if AI generation fails
        setQuestions(sampleQuestions.slice(0, questionCount));
        setTestStarted(true);
        setCurrentQuestion(0);
        setScore(0);
        setTestCompleted(false);
        setStartTime(Date.now());
      }
    } catch (error) {
      console.error('Error generating test questions:', error);
      // Fallback to sample questions
      setQuestions(sampleQuestions.slice(0, questionCount));
      setTestStarted(true);
      setCurrentQuestion(0);
      setScore(0);
      setTestCompleted(false);
      setStartTime(Date.now());
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleNextQuestion = async () => {
    let currentScore = score;
    if (selectedAnswer === questions[currentQuestion].correct) {
      currentScore += 1;
      setScore(currentScore);
    }

    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer('');
    } else {
      // Calculate final results (for potential future use)
      const _timeTaken = Math.round((Date.now() - startTime) / 1000);
      const _finalPercentageScore = Math.round((currentScore / questions.length) * 100);

      // Note: Test result saving disabled for demo mode
      // In production, you would save test results to database here

      setTestCompleted(true);
    }
  };

  const resetTest = () => {
    setTestStarted(false);
    setTestCompleted(false);
    setCurrentQuestion(0);
    setSelectedAnswer('');
    setScore(0);
    setQuestions([]);
  };

  if (testCompleted) {
    const finalScoreDisplay = Math.round((score / questions.length) * 100);
    
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-2xl">
              🎯
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Test Results</h2>
              <p className="text-orange-200">Your performance summary</p>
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
          <h3 className="text-3xl font-bold text-white mb-4">Test Complete!</h3>
          <div className="text-5xl font-bold text-orange-400 mb-2">
            {finalScoreDisplay}%
          </div>
          <p className="text-white/70 mb-6">
            You scored {score} out of {questions.length} questions correctly
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">📊</div>
              <p className="text-white/70 text-sm">Accuracy</p>
              <p className="text-white text-xl font-bold">{finalScoreDisplay}%</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">⏱️</div>
              <p className="text-white/70 text-sm">Time Taken</p>
              <p className="text-white text-xl font-bold">{Math.round((Date.now() - startTime) / 1000 / 60)}:{String(Math.round((Date.now() - startTime) / 1000) % 60).padStart(2, '0')}</p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <div className="text-2xl mb-2">🎯</div>
              <p className="text-white/70 text-sm">Difficulty</p>
              <p className="text-white text-xl font-bold capitalize">{difficulty}</p>
            </div>
          </div>

          <div className="flex justify-center space-x-4">
            <button
              onClick={resetTest}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 rounded-lg text-white font-medium transition-colors"
            >
              Take Another Test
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

  if (testStarted && questions.length > 0) {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-2xl">
              🎯
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Practice Test</h2>
              <p className="text-orange-200">Question {currentQuestion + 1} of {questions.length}</p>
            </div>
          </div>
          <button
            onClick={resetTest}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
          >
            Exit Test
          </button>
        </div>

        {/* Progress Bar */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-white text-sm">Progress</span>
            <span className="text-white text-sm">{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20">
          <h3 className="text-white text-xl font-bold mb-6">{question.question}</h3>
          
          <div className="space-y-3">
            {question.options.map((option: string, index: number) => (
              <button
                key={index}
                onClick={() => handleAnswerSelect(option)}
                className={`w-full p-4 rounded-lg text-left transition-colors border ${
                  selectedAnswer === option
                    ? 'bg-orange-500/30 border-orange-400 text-white'
                    : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'
                }`}
              >
                <span className="font-medium mr-3">{String.fromCharCode(65 + index)}.</span>
                {option}
              </button>
            ))}
          </div>

          <div className="flex justify-between items-center mt-8">
            <div className="text-white/50 text-sm">
              Score: {score}/{currentQuestion + (selectedAnswer ? 1 : 0)}
            </div>
            <button
              onClick={() => { void handleNextQuestion(); }}
              disabled={!selectedAnswer}
              className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
            >
              {currentQuestion + 1 === questions.length ? 'Finish Test' : 'Next Question'} →
            </button>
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
          <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-2xl">
            🎯
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Practice Tests</h2>
            <p className="text-orange-200">Create custom tests to sharpen your skills</p>
          </div>
        </div>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
        >
          ← Back to Galaxy
        </button>
      </div>

      {/* Test Configuration */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold mb-6">🚀 Configure Your Test</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-white/70 text-sm mb-2">Subject</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-4 py-3 bg-white/20 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="">Select a subject</option>
              {subjects.map(subject => (
                <option key={subject} value={subject} className="text-black">{subject}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Difficulty Level</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-3 bg-white/20 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value="easy" className="text-black">Easy</option>
              <option value="medium" className="text-black">Medium</option>
              <option value="hard" className="text-black">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Number of Questions</label>
            <select
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              className="w-full px-4 py-3 bg-white/20 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
            >
              <option value={5} className="text-black">5 Questions</option>
              <option value={10} className="text-black">10 Questions</option>
              <option value={15} className="text-black">15 Questions</option>
              <option value={20} className="text-black">20 Questions</option>
            </select>
          </div>

          <div>
            <label className="block text-white/70 text-sm mb-2">Test Type</label>
            <select className="w-full px-4 py-3 bg-white/20 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="multiple-choice" className="text-black">Multiple Choice</option>
              <option value="true-false" className="text-black">True/False</option>
              <option value="mixed" className="text-black">Mixed</option>
            </select>
          </div>
        </div>

        <button
          onClick={() => { void handleStartTest(); }}
          disabled={!selectedSubject || isGeneratingQuestions}
          className="w-full mt-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
        >
          {isGeneratingQuestions ? 'Generating Questions... 🤖' : 'Start Practice Test 🎯'}
        </button>
      </div>

      {/* Quick Test Options & Recent Scores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h3 className="text-white font-bold mb-4">⚡ Quick Tests</h3>
          <div className="space-y-3">
            {subjects.slice(0, 4).map(testSubject => (
              <button
                key={testSubject}
                onClick={() => {
                  setSelectedSubject(testSubject);
                  void handleStartTest();
                }}
                className="w-full p-3 bg-white/10 hover:bg-white/20 rounded-lg text-white text-left transition-colors"
              >
                {testSubject} - Quick Test
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h3 className="text-white font-bold mb-4">📊 Your Best Scores</h3>
          <div className="space-y-3">
            <div className="text-center py-4">
              <p className="text-white/50 text-sm">Score tracking disabled in demo mode</p>
              <p className="text-white/30 text-xs">In production, your best scores would appear here</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
