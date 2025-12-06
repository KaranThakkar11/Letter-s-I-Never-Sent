import React from 'react';
import { BOOK_TITLE, BOOK_SUBTITLE } from '../constants';

const Header: React.FC = () => {
  return (
    <header className="relative pt-20 pb-12 md:pt-28 md:pb-16 text-center border-b border-celestial-accent/20">
      <div className="max-w-6xl mx-auto px-4 flex flex-col items-center">
        {/* Glowing Title */}
        <h1 className="text-5xl md:text-7xl font-serif font-black text-white mb-4 tracking-tight drop-shadow-[0_0_15px_rgba(251,191,36,0.5)]">
          {BOOK_TITLE}
        </h1>
        <h2 className="text-xl md:text-2xl text-slate-300 font-light mb-10 tracking-wide">
          {BOOK_SUBTITLE}
        </h2>
      </div>
    </header>
  );
};

export default Header;