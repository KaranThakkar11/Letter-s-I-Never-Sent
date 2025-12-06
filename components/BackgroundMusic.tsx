import React, { useEffect, useState, useRef } from 'react';
import { BACKGROUND_MUSIC_URL } from '../constants';

const BackgroundMusic: React.FC = () => {
  const [isMuted, setIsMuted] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (BACKGROUND_MUSIC_URL) {
      const audio = new Audio(BACKGROUND_MUSIC_URL);
      audio.loop = true;
      audio.volume = 0.5;
      audioRef.current = audio;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMute = () => {
    if (!audioRef.current) return;

    if (isMuted) {
      // Attempt to play
      const playPromise = audioRef.current.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsMuted(false);
          })
          .catch((error) => {
            console.error("Audio playback failed:", error);
          });
      }
    } else {
      // Pause
      audioRef.current.pause();
      setIsMuted(true);
    }
  };

  // If no URL is provided, do not render the music button
  if (!BACKGROUND_MUSIC_URL) return null;

  return (
    <button
      onClick={toggleMute}
      className="fixed top-4 right-4 z-50 p-3 rounded-full bg-celestial-primary/80 border border-celestial-accent/50 text-celestial-accent hover:bg-celestial-accent hover:text-celestial-primary transition-all duration-300 shadow-lg backdrop-blur-sm"
      aria-label={isMuted ? "Unmute background music" : "Mute background music"}
      title={isMuted ? "Play Music" : "Mute Music"}
    >
      {isMuted ? (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
        </svg>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 animate-pulse">
           <path strokeLinecap="round" strokeLinejoin="round" d="M9 9l10.5-3m0 6.553v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 11-.99-3.467l2.31-.66a2.25 2.25 0 001.632-2.163zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 01-1.632 2.163l-1.32.377a1.803 1.803 0 01-.99-3.467l2.31-.66A2.25 2.25 0 009 15.553z" />
        </svg>
      )}
    </button>
  );
};

export default BackgroundMusic;