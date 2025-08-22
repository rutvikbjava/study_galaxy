import { useEffect, useRef, useState } from 'react';

interface AITutorProps {
  setCurrentView: (view: string) => void;
}

type Message = {
  type: 'user' | 'ai';
  content: string;
  timestamp: string;
};

export function AITutor({ setCurrentView }: AITutorProps) {
  const [question, setQuestion] = useState('');
  const [subject, setSubject] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      type: 'ai',
      content: "Hello! I'm your AI Tutor 🦸‍♂️. I'm here to help you understand any subject. What would you like to learn about today?",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Note: Database operations disabled for demo mode

  useEffect(() => {
    if (subject) {
      // Reset with initial AI message for new subject
      setMessages([
        {
          type: 'ai',
          content: `Hello! I'm your AI Tutor 🦸‍♂️ for ${subject}. What would you like to learn about today?`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    }
  }, [subject]);

  useEffect(() => {
    chatContainerRef.current?.scrollTo({ top: chatContainerRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !subject) return;

    console.log('AI Tutor: Starting question submission', { question, subject });
    setIsLoading(true);

    const userMessage: Message = {
      type: 'user',
      content: question,
      timestamp: new Date().toLocaleTimeString()
    };

    // Optimistically update UI with user message
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setQuestion('');

    try {
      console.log('AI Tutor: Calling Python API directly');

      // Call Python API directly instead of through Convex
      const response = await fetch('http://localhost:5000/api/ai-tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: question,
          subject: subject,
          session_id: `tutor_session_${subject.toLowerCase().replace(/\s+/g, '_')}`
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      const aiResponseContent = data.response;
      console.log('AI Tutor: Received response', aiResponseContent);

      const aiMessage: Message = {
        type: 'ai',
        content: aiResponseContent,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages((prevMessages) => {
        const updatedMessages = [...prevMessages, aiMessage];
        // Note: Conversation saving disabled for demo mode
        // In production, you would save to database here
        return updatedMessages;
      });

    } catch (error) {
      console.error('AI Tutor: Error generating response:', error);
      const errorMessage: Message = {
        type: 'ai',
        content: "I apologize, but I'm having trouble generating a response right now. Please try again in a moment.",
        timestamp: new Date().toLocaleTimeString()
      };
      setMessages((prevMessages) => {
        const updatedMessages = [...prevMessages, errorMessage];
        // Note: Error conversation saving disabled for demo mode
        return updatedMessages;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const quickTopics = [
    'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History', 'Literature', 'Computer Science', 'Economics'
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-2xl">
            🦸‍♂️
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">AI Tutor</h2>
            <p className="text-blue-200">Your personal learning superhero</p>
          </div>
        </div>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
        >
          ← Back to Galaxy
        </button>
      </div>

      {/* Chat Interface */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 overflow-hidden">
        <div ref={chatContainerRef} className="h-96 overflow-y-auto p-6 space-y-4">
          {messages.map((message, index) => (
            <div key={index} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                message.type === 'user'
                  ? 'bg-blue-500 text-white'
                  : 'bg-white/20 text-white border border-white/20'
              }`}>
                <p className="text-sm whitespace-pre-line">{message.content}</p>
                <p className="text-xs opacity-70 mt-1">{message.timestamp}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white/20 text-white border border-white/20 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Form */}
        <div className="border-t border-white/20 p-4">
          <form onSubmit={(e) => { void handleSubmit(e); }} className="space-y-3">
            <div className="flex space-x-2">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="px-3 py-2 bg-white/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select Subject</option>
                {quickTopics.map(topic => (
                  <option key={topic} value={topic} className="text-black">{topic}</option>
                ))}
              </select>
              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 px-4 py-2 bg-white/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={!question.trim() || !subject || isLoading}
                className="px-6 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
              >
                {isLoading ? '...' : 'Ask 🚀'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Quick Topics */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold mb-4">🌟 Popular Topics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickTopics.map(topic => (
            <button
              key={topic}
              onClick={() => setSubject(topic)}
              className={`p-3 rounded-lg text-white text-sm transition-colors border ${
                subject === topic
                  ? 'bg-blue-500/30 border-blue-400'
                  : 'bg-white/10 hover:bg-white/20 border-white/10'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
