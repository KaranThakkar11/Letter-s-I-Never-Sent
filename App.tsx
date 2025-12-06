import React, { useEffect } from 'react';
import Header from './components/Header';
import Features from './components/Features';
import OrderForm from './components/OrderForm';
import Footer from './components/Footer';
import BackgroundMusic from './components/BackgroundMusic';
import { initFirebase } from './services/firebaseService';

const App: React.FC = () => {
  
  useEffect(() => {
    initFirebase();
  }, []);

  return (
    <div className="min-h-screen bg-celestial-dark font-sans relative overflow-x-hidden selection:bg-celestial-accent selection:text-celestial-dark">
      {/* Starry Background Container */}
      <div className="fixed inset-0 pointer-events-none z-0 star-bg animate-twinkle opacity-60"></div>
      
      {/* Music Controller */}
      <BackgroundMusic />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        
        {/* Decorative Divider */}
        <div className="w-full h-px bg-gradient-to-r from-transparent via-celestial-accent/30 to-transparent my-4"></div>

        <Features />
        
        <OrderForm />
        
        <Footer />
      </div>
    </div>
  );
};

export default App;
