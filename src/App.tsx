import { useState, useEffect } from "react";
import { Toaster } from "sonner";
import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Dashboard } from "./components/Dashboard";
import { AITutor } from "./components/AITutor";
import { NoteGenerator } from "./components/NoteGenerator";
import { PracticeTests } from "./components/PracticeTests";
import { TimedChallenge } from "./components/TimedChallenge";
import { ProgressReport } from "./components/ProgressReport";

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const { signIn } = useAuthActions();
  const [authAttempted, setAuthAttempted] = useState(false);

  // Check if user is authenticated by trying to query something
  const authCheck = useQuery(api.tutor.getConversation, { subject: "test" });

  // Auto-sign in anonymously for demo purposes
  useEffect(() => {
    const autoSignIn = async () => {
      if (!authAttempted) {
        setAuthAttempted(true);
        try {
          console.log("Attempting anonymous sign-in...");
          await signIn("anonymous");
          console.log("Anonymous sign-in successful!");
        } catch (error) {
          console.log("Auto sign-in failed or user already signed in:", error);
        }
      }
    };
    void autoSignIn();
  }, [signIn, authAttempted]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Animated stars background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="stars"></div>
        <div className="stars2"></div>
        <div className="stars3"></div>
      </div>
      
      <header className="relative z-10 bg-black/20 backdrop-blur-md border-b border-purple-500/30">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-xl">🚀</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Study Galaxy</h1>
          </div>
          <div className="text-white/70 text-sm">
            {authCheck === undefined ? "⚠️ Connecting..." : "✅ Connected"}
          </div>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-white mb-2">
              Welcome to Your Study Galaxy, Explorer! 🌟
            </h2>
            <p className="text-purple-200 text-lg">
              Embark on your learning journey with AI-powered study tools
            </p>
          </div>

          {currentView === 'dashboard' && <Dashboard setCurrentView={setCurrentView} />}
          {currentView === 'ai-tutor' && <AITutor setCurrentView={setCurrentView} />}
          {currentView === 'note-generator' && <NoteGenerator setCurrentView={setCurrentView} />}
          {currentView === 'practice-tests' && <PracticeTests setCurrentView={setCurrentView} />}
          {currentView === 'timed-challenge' && <TimedChallenge setCurrentView={setCurrentView} />}
          {currentView === 'progress-report' && <ProgressReport setCurrentView={setCurrentView} />}
        </div>
      </main>
      
      <Toaster />
    </div>
  );
}
