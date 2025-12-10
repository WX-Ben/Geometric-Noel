import React, { useState, useEffect, useRef } from 'react';
import { AppState } from '../types';

interface UIProps {
  state: AppState;
  onBackToHome: () => void;
}

const QUOTES = [
  "“Merry Christmas, everyone!” — Harry Potter and the Sorcerer’s Stone",
  "“Christmas is all about family.” — The Santa Clause",
  "“Merry Christmas to all, and to all a good night!” — The Santa Clause",
  "“There’s no greater gift than friendship.” — Arthur Christmas",
  "“Christmas is the perfect time to tell someone you love them.” — Love Actually",
  "“Christmas is a time to be with the people you love.” — Love Actually",
  "“Just remember, the true spirit of Christmas comes from your heart.” — Dr. Seuss’ How the Grinch Stole Christmas",
  "“Christmas isn’t a season. It’s a feeling.” — White Christmas",
  "“Count your blessings instead of sheep.” — White Christmas",
  "“I will honor Christmas in my heart.” — A Christmas Carol",
  "“Christmas waves a magic wand over this world.” — One Magic Christmas",
  "“Let’s make this the most magical Christmas ever.” — The Christmas Chronicles",
  "“We must find the spirit of Christmas within ourselves.” — The Christmas Chronicles",
  "“Christmas teaches us to be grateful.” — The Nutcracker",
  "“Christmas is a season of hope.” — The Nutcracker",
  "“May your days be merry and bright.” — Holiday Inn",
  "“God bless us, every one!” — A Christmas Carol",
  "“This is Christmas. The season of perpetual hope.” — Home Alone",
  "“Believe in the magic of Christmas.” — The Christmas Chronicles 2",
  "“Christmas is the season of joy, of gift-giving, and of families united.” — The Muppet Christmas Carol",
  "“Christmas has a way of bringing out the best in people.” — Jingle All the Way",
  "“Christmas is a time for miracles, no matter how small.” — A Boy Called Christmas",
  "“Some Christmas memories never fade.” — A Christmas Story",
  "“Christmas is not a date. It is a state of mind.” — Miracle on 34th Street",
  "“It’s Christmas. Let’s be brave and take chances.” — Last Christmas",
  "“Christmas is a time to believe in things we can’t see.” — The Polar Express",
  "“May your Christmas be full of surprises.” — Christmas with the Kranks",
  "“Every Christmas, we get to rewrite our story a little.” — Happiest Season",
  "“Let’s make this Christmas one to remember.” — A Very Murray Christmas",
  "“Sometimes all you need for Christmas is a little faith.” — A Christmas Miracle"
];

const UI: React.FC<UIProps> = ({ state, onBackToHome }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const [isTypingStarted, setIsTypingStarted] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Clear any existing typing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    if (state === AppState.SCATTERED) {
      // Hide text on explode
      setDisplayedText('');
      setIsTypingComplete(false);
      setIsTypingStarted(false);
    } else {
      // Pick a random quote
      const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
      
      // Calculate random pause points
      const pauseCount = Math.floor(Math.random() * 5) + 1;
      const pauseIndices = new Set<number>();
      for (let i = 0; i < pauseCount; i++) {
        pauseIndices.add(Math.floor(Math.random() * (quote.length - 2)) + 1);
      }

      let charIndex = 0;
      setIsTypingComplete(false);
      setIsTypingStarted(false);
      setDisplayedText('');

      const typeNextChar = () => {
        setIsTypingStarted(true);

        if (charIndex < quote.length) {
          setDisplayedText(quote.substring(0, charIndex + 1));
          
          let delay = 100; // Base slow speed
          delay += (Math.random() * 40);

          if (pauseIndices.has(charIndex)) {
            delay = 300;
          }

          charIndex++;
          timeoutRef.current = setTimeout(typeNextChar, delay);
        } else {
          setIsTypingComplete(true);
        }
      };

      // Start typing after a delay to allow Star to settle
      timeoutRef.current = setTimeout(typeNextChar, 2500); 
    }

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [state]);

  // Helper to render text with different weights
  const renderQuote = () => {
    const parts = displayedText.split('—');
    const mainQuote = parts[0];
    const author = parts.length > 1 ? parts[1] : null;

    return (
      <>
        {mainQuote}
        {author !== null && (
          <>
            {/* The dash itself */}
            <span className="font-light opacity-90">—</span>
            {/* The author text */}
            <span className="font-light opacity-90">
              {author}
            </span>
          </>
        )}
      </>
    );
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between items-center py-10 z-10 select-none">
      
      {/* Top Section: Quote Only */}
      {/* Changed mt-12 to mt-4 to move it up further */}
      <div className="text-center animate-fade-in-down mt-4 flex flex-col items-center gap-2">
        {/* Subtitle Quote - American Typewriter */}
        <div className="h-16 flex items-start justify-center px-4">
           <p className="text-gold/90 font-['American_Typewriter','Courier_New',serif] text-sm md:text-lg max-w-2xl text-center leading-relaxed drop-shadow-md">
            {renderQuote()}
            {/* Cursor logic: Show only if typing started, not complete, and in tree shape. No animation (solid). */}
            {state === AppState.TREE_SHAPE && isTypingStarted && !isTypingComplete && (
              <span>|</span>
            )}
          </p>
        </div>
      </div>

      {/* Bottom Section: Back to Home */}
      {/* Using pointer-events-auto because the parent has pointer-events-none */}
      <div className="mb-4 pointer-events-auto opacity-80 hover:opacity-100 transition-opacity">
        <button 
          onClick={onBackToHome}
          className="font-serif text-[10px] md:text-xs text-gold/60 tracking-wider hover:text-gold outline-none border-none bg-transparent cursor-pointer"
        >
          Back to Home
        </button>
      </div>

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-down {
          animation: fadeInDown 2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default UI;