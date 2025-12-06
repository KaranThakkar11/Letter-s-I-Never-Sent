import React, { useState, useRef, useEffect } from 'react';
import { generateRomanticCaption, getAuthorWelcomeAudio } from '../services/geminiService';

const Features: React.FC = () => {
  // TTS State
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Caption State
  const [city, setCity] = useState('');
  const [caption, setCaption] = useState<string | null>(null);
  const [isGeneratingCaption, setIsGeneratingCaption] = useState(false);

  useEffect(() => {
    // Cleanup audio URL if it exists
    return () => {
        if (audioRef.current && audioRef.current.src) {
            URL.revokeObjectURL(audioRef.current.src);
        }
    }
  }, []);

  const handlePlayMessage = async () => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (audioRef.current && audioRef.current.src) {
      // Audio already loaded, just play
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }

    setIsLoadingAudio(true);
    const audioUrl = await getAuthorWelcomeAudio();
    setIsLoadingAudio(false);

    if (audioUrl) {
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => setIsPlaying(false);
      audio.play();
      setIsPlaying(true);
    } else {
      alert("Unable to load the author's message at this time.");
    }
  };

  const handleGenerateCaption = async () => {
    if (!city.trim()) {
      alert("Please enter a city name first.");
      return;
    }
    setIsGeneratingCaption(true);
    setCaption(null);
    const result = await generateRomanticCaption(city);
    setCaption(result);
    setIsGeneratingCaption(false);
  };

  return (
    <section className="max-w-4xl mx-auto px-4 py-8 w-full">
      <div className="bg-celestial-primary/50 backdrop-blur-md border border-celestial-accent/20 p-8 rounded-2xl shadow-xl">
        <h3 className="text-2xl font-serif font-bold text-celestial-glow mb-6 text-center">
          ✨ Personalized Experience
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* TTS Feature */}
          <div className="bg-slate-800/80 p-6 rounded-xl border border-slate-700 hover:border-celestial-accent/50 transition-colors">
            <h4 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>🎙️</span> Author's Welcome
            </h4>
            <p className="text-sm text-slate-400 mb-6">
              Hear a special message from Karan Thakkar about the journey of this book.
            </p>
            <button
              onClick={handlePlayMessage}
              disabled={isLoadingAudio}
              className="w-full py-3 px-4 rounded-lg bg-slate-700 hover:bg-slate-600 text-celestial-accent font-semibold transition-all flex items-center justify-center gap-2"
            >
              {isLoadingAudio ? (
                 <span className="animate-pulse">Loading Audio...</span>
              ) : isPlaying ? (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                  Pause Message
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                  Play Message
                </>
              )}
            </button>
          </div>

          {/* Caption Generator */}
          <div className="bg-slate-800/80 p-6 rounded-xl border border-slate-700 hover:border-celestial-accent/50 transition-colors">
            <h4 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
              <span>💫</span> Cosmic Caption
            </h4>
            <p className="text-sm text-slate-400 mb-4">
              Enter your city to reveal a poetic caption for when your book arrives.
            </p>
            <div className="flex gap-2 mb-4">
              <input 
                type="text" 
                placeholder="Your City..." 
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-celestial-accent text-sm"
              />
              <button 
                onClick={handleGenerateCaption}
                disabled={isGeneratingCaption}
                className="bg-celestial-accent hover:bg-amber-600 text-slate-900 font-bold px-4 py-2 rounded-lg text-sm transition-colors disabled:opacity-50"
              >
                {isGeneratingCaption ? '...' : 'Generate'}
              </button>
            </div>
            {caption && (
              <div className="p-3 bg-slate-900/50 rounded-lg border-l-2 border-celestial-glow">
                <p className="text-celestial-glow italic text-sm font-serif">"{caption}"</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
};

export default Features;
