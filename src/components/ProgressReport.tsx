import { useState } from 'react';
import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';

interface ProgressReportProps {
  setCurrentView: (view: string) => void;
}

export function ProgressReport({ setCurrentView }: ProgressReportProps) {
  const userStats = useQuery(api.users.getUserStats);
  const achievements = useQuery(api.achievements.getUserAchievements);

  const [selectedSubject, setSelectedSubject] = useState('All');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const subjects = [
    'All', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 
    'Literature', 'Computer Science', 'Economics', 'Psychology', 'Geography'
  ];

  // Helper to calculate total duration in minutes
  const calculateTotalDuration = (sessions: any[]) => {
    return sessions?.reduce((sum, session) => sum + (session.duration || 0), 0) || 0;
  };

  // Helper to calculate average score
  const calculateAverageScore = (sessions: any[]) => {
    const scoredSessions = sessions?.filter(session => typeof session.score === 'number') || [];
    if (scoredSessions.length === 0) return 0;
    const totalScore = scoredSessions.reduce((sum, session) => sum + session.score, 0);
    return Math.round(totalScore / scoredSessions.length);
  };

  // Filter sessions by selected subject
  const filteredSessions = selectedSubject === 'All'
    ? userStats?.recentSessions || []
    : userStats?.recentSessions.filter(session => session.subject === selectedSubject) || [];

  const totalStudyMinutes = calculateTotalDuration(filteredSessions);
  const totalStudyHours = Math.round(totalStudyMinutes / 60);
  const averageScore = calculateAverageScore(filteredSessions);
  const totalSessions = filteredSessions.length;

  // Aggregate study data by type for the chart
  const studyTypeBreakdown = (userStats?.recentSessions || []).reduce((acc: Record<string, number>, session: any) => {
    acc[session.type] = (acc[session.type] || 0) + (session.duration || 0);
    return acc;
  }, {});

  const chartData = Object.entries(studyTypeBreakdown).map(([type, duration]) => ({
    name: type.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase()),
    value: duration,
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-full flex items-center justify-center text-2xl">
            📊
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Progress Report</h2>
            <p className="text-indigo-200">Your learning journey at a glance</p>
          </div>
        </div>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
        >
          ← Back to Galaxy
        </button>
      </div>

      {/* Quick Stats Summary */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold text-xl mb-4">Overall Progress</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-white/70 text-sm">Total Sessions</p>
            <p className="text-white text-2xl font-bold">{userStats?.profile?.totalSessions || 0}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-white/70 text-sm">Total Study Hours</p>
            <p className="text-white text-2xl font-bold">{Math.round(userStats?.profile?.totalStudyHours || 0)}h</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-white/70 text-sm">Average Score</p>
            <p className="text-white text-2xl font-bold">{userStats?.profile?.averageScore || 0}%</p>
          </div>
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <p className="text-white/70 text-sm">Current Streak</p>
            <p className="text-white text-2xl font-bold">{userStats?.profile?.studyStreak || 0} days</p>
          </div>
        </div>
      </div>

      {/* Dynamic Progress Overview */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold text-xl mb-4">Subject-wise Performance</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {subjects.map(subject => (
            <button
              key={subject}
              onClick={() => setSelectedSubject(subject)}
              className={`px-4 py-2 rounded-full text-sm transition-colors ${selectedSubject === subject ? 'bg-indigo-500 text-white' : 'bg-white/10 text-white/70 hover:bg-white/20'}`}
            >
              {subject}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center mt-4">
          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-white/70 text-sm">Total Sessions ({selectedSubject})</p>
            <p className="text-white text-xl font-bold">{totalSessions}</p>
          </div>
          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-white/70 text-sm">Total Hours ({selectedSubject})</p>
            <p className="text-white text-xl font-bold">{totalStudyHours}h</p>
          </div>
          <div className="bg-white/5 rounded-lg p-4">
            <p className="text-white/70 text-sm">Avg. Score ({selectedSubject})</p>
            <p className="text-white text-xl font-bold">{averageScore}%</p>
          </div>
        </div>
      </div>

      {/* Study Mode Breakdown Chart - Placeholder */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold text-xl mb-4">Study Mode Breakdown</h3>
        <div className="w-full h-48 flex items-center justify-center text-white/50">
          {chartData.length > 0 ? (
            <div className="flex flex-col items-center">
              {chartData.map((data, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: `hsl(${index * 60}, 70%, 60%)` }}></span>
                  <span className="text-sm">{data.name}: {data.value} minutes</span>
                </div>
              ))}
            </div>
          ) : (
            <p>No study session data to display.</p>
          )}
        </div>
      </div>

      {/* AI Progress Analysis - Placeholder */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold text-xl mb-4">AI Progress Analysis</h3>
        {aiAnalysis ? (
          <div className="prose prose-invert max-w-none text-white/90 text-sm">
            <div dangerouslySetInnerHTML={{ __html: aiAnalysis }} />
          </div>
        ) : (
          <div className="text-white/70 text-sm">
            <p>This section will provide AI-powered insights and recommendations based on your study data.</p>
            <p className="mt-2">Please complete more study sessions, tests, and challenges to receive your personalized report!</p>
          </div>
        )}
        <button
          onClick={void (async () => {
            if (!userStats) return;
            setIsAnalyzing(true);
            setAiAnalysis(null); // Clear previous analysis
            try {
              const response = await fetch('http://localhost:5000/api/analyze-progress', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ study_data: userStats })
              });

              if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
              }

              const data = await response.json();
              setAiAnalysis(data.analysis);
            } catch (error) {
              console.error('Error fetching AI analysis:', error);
              setAiAnalysis("Failed to load AI analysis. Please try again later.");
            } finally {
              setIsAnalyzing(false);
            }
          })}
          disabled={!userStats || isAnalyzing}
          className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 rounded-lg text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAnalyzing ? 'Analyzing... 🧠' : 'Get AI Analysis'}
        </button>
      </div>

      {/* Achievements */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold text-xl mb-4">Achievements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements && achievements.length > 0 ? (
            achievements.map(achievement => (
              <div key={achievement._id} className="flex items-center space-x-3 bg-white/5 rounded-lg p-3">
                <div className="text-3xl">{achievement.icon}</div>
                <div>
                  <p className="text-white font-bold text-sm">{achievement.title}</p>
                  <p className="text-white/70 text-xs">{achievement.description}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-4">
              <div className="text-4xl mb-2">⭐</div>
              <p className="text-white/70">No achievements yet.</p>
              <p className="text-white/50 text-sm">Keep studying to unlock new milestones!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
