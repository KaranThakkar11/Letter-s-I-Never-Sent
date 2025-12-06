import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-10 mt-auto relative z-10">
      <div className="max-w-6xl mx-auto px-4 text-center">
        <h3 className="text-celestial-accent font-serif font-bold text-xl mb-6">Connect with the Author</h3>
        <div className="flex flex-col md:flex-row justify-center items-center gap-6 text-slate-400">
          <a href="https://wa.me/919325696692" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-2">
            <span>WhatsApp</span>
          </a>
          <span className="hidden md:block text-slate-700">•</span>
          <a href="mailto:mr.karan.thakkar13@gmail.com" className="hover:text-white transition-colors flex items-center gap-2">
            <span>Email</span>
          </a>
          <span className="hidden md:block text-slate-700">•</span>
          <a href="https://www.instagram.com/karxn11._" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-2">
            <span>Instagram</span>
          </a>
        </div>
        <p className="mt-8 text-xs text-slate-600">
          © 2025 Karan Thakkar. All rights reserved. <br/>
          App designed with Gemini & React.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
