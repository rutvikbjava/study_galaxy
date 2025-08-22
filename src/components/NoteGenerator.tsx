import { useRef, useState } from 'react';

interface NoteGeneratorProps {
  setCurrentView: (view: string) => void;
}

export function NoteGenerator({ setCurrentView }: NoteGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [inputText, setInputText] = useState('');
  const [noteStyle, setNoteStyle] = useState('outline');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedNote, setGeneratedNote] = useState<string>('');
  const noteRef = useRef<HTMLDivElement>(null);

  // Note: Database operations disabled for demo mode
  // const saveNotes = useMutation(api.notes.saveNotes);
  // const deleteNotes = useMutation(api.notes.deleteNotes);
  // const generatedNotes = useQuery(api.notes.getUserNotes, { limit: 10 });

  const noteStyles = [
    { id: 'outline', name: 'Outline', icon: '📝' },
    { id: 'mindmap', name: 'Mind Map', icon: '🧠' },
    { id: 'flashcards', name: 'Flashcards', icon: '🏷️' },
    { id: 'summary', name: 'Summary', icon: '📚' }
  ];

  const handleGenerateNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    console.log('Note Generator: Starting note generation', { topic, inputText, noteStyle });
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/generate-notes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: topic,
          input_text: inputText,
          note_style: noteStyle
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Set the generated note for display
      setGeneratedNote(data.notes);

      // Note: Database saving disabled for demo mode
      // In production, you would save notes to database here
      
      setTopic('');
      setInputText('');
      setNoteStyle('outline');

      // Scroll to the latest note
      noteRef.current?.scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
      console.error('Error generating notes:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Note: Delete functionality disabled for demo mode

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-2xl">
            📝
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">Note Generator</h2>
            <p className="text-green-200">Transform topics into structured notes</p>
          </div>
        </div>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white transition-colors"
        >
          ← Back to Galaxy
        </button>
      </div>

      {/* Note Generation Form */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-white font-bold mb-6">✍️ Generate New Notes</h3>
        <form onSubmit={(e) => { void handleGenerateNotes(e); }} className="space-y-4">
          <div>
            <label htmlFor="topic" className="block text-white/70 text-sm mb-2">Topic</label>
            <input
              type="text"
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Photosynthesis, Quantum Physics, World War II"
              className="w-full px-4 py-3 bg-white/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-green-500"
              required
              disabled={isLoading}
            />
          </div>
          <div>
            <label htmlFor="inputText" className="block text-white/70 text-sm mb-2">Optional: Source Text / Keywords</label>
            <textarea
              id="inputText"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste relevant text, keywords, or concepts to generate notes from (optional)"
              rows={5}
              className="w-full px-4 py-3 bg-white/20 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-green-500"
              disabled={isLoading}
            ></textarea>
          </div>
          <div>
            <label htmlFor="noteStyle" className="block text-white/70 text-sm mb-2">Note Style</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {noteStyles.map(style => (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => setNoteStyle(style.id)}
                  className={`p-3 rounded-lg text-white text-sm transition-colors border ${noteStyle === style.id ? 'bg-green-500/30 border-green-400' : 'bg-white/10 hover:bg-white/20 border-white/10'}`}
                  disabled={isLoading}
                >
                  {style.icon} {style.name}
                </button>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={!topic.trim() || isLoading}
            className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-white font-medium transition-colors"
          >
            {isLoading ? 'Generating Notes... 🧠' : 'Generate Notes 📝'}
          </button>
        </form>
      </div>

      {/* Generated Notes Display */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 min-h-[200px]">
        <h3 className="text-white text-xl font-bold mb-4">Generated Notes</h3>
        {generatedNote ? (
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <h4 className="text-white font-bold text-lg mb-2">{topic} ({noteStyle})</h4>
            <div className="prose prose-invert max-w-none text-white/90 text-sm">
              <div dangerouslySetInnerHTML={{ __html: generatedNote }} />
            </div>
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">💡</div>
            <p className="text-white/70">No notes generated yet.</p>
            <p className="text-white/50 text-sm">Start by entering a topic above!</p>
          </div>
        )}
      </div>
    </div>
  );
}
