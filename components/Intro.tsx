import React, { useState, useEffect } from 'react';

interface IntroProps {
  onDismiss: () => void;
  visible: boolean;
}

const Intro: React.FC<IntroProps> = ({ onDismiss, visible }) => {
  const [shouldRender, setShouldRender] = useState(visible);

  useEffect(() => {
    if (visible) {
      setShouldRender(true);
    } else {
      // Wait for the fade-out transition (1.5s) before unmounting
      const timer = setTimeout(() => setShouldRender(false), 1500);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  if (!shouldRender) return null;

  return (
    <div 
      onClick={visible ? onDismiss : undefined}
      className={`absolute inset-0 z-50 flex items-center justify-center cursor-pointer transition-all duration-[1500ms] ease-in-out
        ${visible ? 'backdrop-blur-xl bg-black/40 opacity-100' : 'backdrop-blur-none bg-black/0 opacity-0 pointer-events-none'}
      `}
    >
      {/* 
        Container Logic:
        - flex-col: Stack title and signature vertically.
        - w-fit + mx-auto: The container shrinks to fit the widest element (the Title) and centers itself horizontally.
        - This ensures the 'text-right' signature aligns perfectly with the right edge of the title.
      */}
      <div className="relative flex flex-col w-fit mx-auto p-4">
        
        {/* Animated Text Container: Merry Christmas */}
        {/* Added whitespace-nowrap to ensure the container width is calculated based on the full text line */}
        <div className={`whitespace-nowrap text-center ${visible ? 'animate-particle-reveal' : 'opacity-0'}`}>
          <h1 className="font-lobster text-5xl md:text-8xl lg:text-9xl text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FFD700] to-white bg-[length:200%_auto] animate-shimmer-title drop-shadow-[0_0_25px_rgba(255,215,0,0.5)] py-4 px-2 tracking-wide leading-relaxed">
            Merry Christmas
          </h1>
        </div>

        {/* Signature Line: — from BenBen */}
        {/* 
            Changes:
            - text-right: Aligns text to the right side of the container (which is defined by the title width).
            - Size: Reduced further to text-lg md:text-2xl.
            - Spacing: mt-2 to tuck it underneath comfortably.
        */}
        <div className={`mt-2 w-full text-right ${visible ? 'animate-particle-reveal' : 'opacity-0'}`}>
          <p className="font-lobster text-lg md:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FFD700] to-white bg-[length:200%_auto] animate-shimmer-signature drop-shadow-[0_0_8px_rgba(255,215,0,0.3)] pb-2 pr-4 md:pr-6">
            — from BenBen
          </p>
        </div>

      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 0% 50%; }
          100% { background-position: -200% 50%; }
        }
        @keyframes particleReveal {
          0% {
            opacity: 0;
            filter: blur(12px);
            letter-spacing: 0.2em;
            transform: scale(0.95);
          }
          100% {
            opacity: 1;
            filter: blur(0);
            letter-spacing: normal;
            transform: scale(1);
          }
        }
        /* Desynchronized, slower, and organic easing */
        .animate-shimmer-title {
          animation: shimmer 9s ease-in-out infinite;
        }
        .animate-shimmer-signature {
          animation: shimmer 13s ease-in-out infinite;
        }
        .animate-particle-reveal {
          animation: particleReveal 3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Intro;