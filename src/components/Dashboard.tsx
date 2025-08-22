import { useQuery } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { Doc } from '../../convex/_generated/dataModel';

interface DashboardProps {
  setCurrentView: (view: string) => void;
}

export function Dashboard({ setCurrentView }: DashboardProps) {
  const userStats = useQuery(api.users.getUserStats);

  const features = [
    {
      id: 'ai-tutor',
      title: 'AI Tutor',
      description: 'Get personalized explanations on any subject',
      icon: '🦸‍♂️',
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-500/20 to-cyan-500/20'
    },
    {
      id: 'note-generator',
      title: 'Note Generator',
      description: 'Generate structured notes from text or topics',
      icon: '📝',
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-500/20 to-emerald-500/20'
    },
    {
      id: 'practice-tests',
      title: 'Practice Tests',
      description: 'Create custom tests to sharpen your skills',
      icon: '🎯',
      gradient: 'from-orange-500 to-red-500',
      bgGradient: 'from-orange-500/20 to-red-500/20'
    },
    {
      id: 'timed-challenge',
      title: 'Timed Challenge',
      description: 'Test your knowledge under pressure',
      icon: '⚡',
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-500/20 to-pink-500/20'
    },
    {
      id: 'progress-report',
      title: 'Progress Report',
      description: 'Track your performance and study habits',
      icon: '📊',
      gradient: 'from-indigo-500 to-blue-500',
      bgGradient: 'from-indigo-500/20 to-blue-500/20'
    }
  ];

  const formatActivityTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    return 'Just now';
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'ai-tutor': return '🦸‍♂️';
      case 'practice-test': return '🎯';
      case 'timed-challenge': return '⚡';
      case 'note-generation': return '📝';
      default: return '📚';
    }
  };

  const getActivityDescription = (session: Doc<"studySessions">) => {
    switch (session.type) {
      case 'ai-tutor':
        return `AI Tutor session on "${session.subject}"`;
      case 'practice-test':
        return `Practice test in ${session.subject} - ${session.score}%`;
      case 'timed-challenge':
        return `Timed challenge - ${session.score}% accuracy`;
      case 'note-generation':
        return `Generated notes for "${session.metadata?.topic || session.subject}"`;
      default:
        return `Study session in ${session.subject}`;
    }
  };

  const profile = userStats?.profile;
  const recentSessions = userStats?.recentSessions;

  return (
    <div className="space-y-8">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xl">📚</span>
            </div>
            <div>
              <p className="text-white/70 text-sm">Total Sessions</p>
              <p className="text-white text-2xl font-bold">{profile?.totalSessions || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xl">🏆</span>
            </div>
            <div>
              <p className="text-white/70 text-sm">Total Study Hours</p>
              <p className="text-white text-2xl font-bold">{Math.round(profile?.totalStudyHours || 0)}h</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xl">⭐</span>
            </div>
            <div>
              <p className="text-white/70 text-sm">Average Score</p>
              <p className="text-white text-2xl font-bold">{profile?.averageScore || 0}%</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-pink-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xl">🔥</span>
            </div>
            <div>
              <p className="text-white/70 text-sm">Study Streak</p>
              <p className="text-white text-2xl font-bold">{profile?.studyStreak || 0} days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <div
            key={feature.id}
            onClick={() => setCurrentView(feature.id)}
            className="group cursor-pointer transform hover:scale-105 transition-all duration-300"
          >
            <div className={`bg-gradient-to-br ${feature.bgGradient} backdrop-blur-md rounded-xl p-6 border border-white/20 hover:border-white/40 h-full`}>
              <div className="flex flex-col items-center text-center space-y-4">
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-full flex items-center justify-center text-3xl group-hover:animate-pulse`}>
                  {feature.icon}
                </div>
                <div>
                  <h3 className="text-white text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-white/70 text-sm">{feature.description}</p>
                </div>
                <div className="mt-4 px-4 py-2 bg-white/20 rounded-full text-white text-sm font-medium group-hover:bg-white/30 transition-colors">
                  Launch →
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white text-xl font-bold mb-4">🌟 Recent Activity</h3>
        <div className="space-y-3">
          {recentSessions && recentSessions.length > 0 ? (
            recentSessions.map((session: Doc<"studySessions">, _index: number) => (
              <div key={session._id} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-sm">
                  {getActivityIcon(session.type)}
                </div>
                <div className="flex-1">
                  <p className="text-white text-sm">{getActivityDescription(session)}</p>
                  <p className="text-white/50 text-xs">{formatActivityTime(session._creationTime)}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">🚀</div>
              <p className="text-white/70">Start your learning journey!</p>
              <p className="text-white/50 text-sm">Your study activities will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
