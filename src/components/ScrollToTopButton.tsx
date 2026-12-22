import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';

interface ScrollToTopButtonProps {
  variant?: 'default' | 'public-profile' | 'awards' | 'mart';
  hasMobileBottomNav?: boolean;
}

export const ScrollToTopButton: React.FC<ScrollToTopButtonProps> = ({
  variant = 'default',
  hasMobileBottomNav = false,
}) => {
  const [showScrollUp, setShowScrollUp] = useState(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      setShowScrollUp(scrollY > 120);
      setShowScrollDown(maxScroll > 200 && scrollY < maxScroll - 120);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const handleScrollUp = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollDown = () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  };

  // Explicit hex colors + onboarding-white-text ensure crisp contrast across light & dark surfaces
  const surfaceClasses =
    variant === 'public-profile'
      ? 'bg-[#081A54] hover:bg-[#0D287A] border-[#E8B844]/75 text-[#FCE28E] hover:text-[#FFFFFF] shadow-[0_8px_20px_-6px_rgba(4,13,43,0.65)]'
      : variant === 'awards'
      ? 'bg-[#340510] hover:bg-[#4A0818] border-[#FDE68A]/55 text-[#FDE68A] hover:text-[#FFFFFF] shadow-[0_8px_20px_-6px_rgba(25,2,8,0.65)]'
      : variant === 'mart'
      ? 'bg-[#121211] hover:bg-[#292524] border-[#D6D3D1]/45 text-[#FAF9F6] hover:text-[#FFFFFF] shadow-[0_8px_20px_-6px_rgba(18,18,17,0.5)]'
      : 'bg-[#0B1E38] hover:bg-[#13305A] border-[#38BDF8]/45 text-[#FFFFFF] hover:text-[#FFFFFF] shadow-[0_8px_20px_-6px_rgba(11,30,56,0.55)]';

  const positionClasses = hasMobileBottomNav
    ? 'bottom-[72px] right-3 md:bottom-5 md:right-5'
    : 'bottom-3 right-3 sm:bottom-5 sm:right-5';

  const isVisible = showScrollUp || showScrollDown;

  return (
    <div
      className={`print:hidden fixed ${positionClasses} z-[85] flex flex-col gap-1.5 transition-all duration-200 pointer-events-auto ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      {/* Scroll Up Button */}
      <button
        type="button"
        onClick={handleScrollUp}
        aria-label="Scroll to top"
        title="Scroll to top"
        className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 backdrop-blur-md onboarding-white-text transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] active:scale-95 ${surfaceClasses} ${
          showScrollUp ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2.25]" />
      </button>

      {/* Scroll Down Button */}
      <button
        type="button"
        onClick={handleScrollDown}
        aria-label="Scroll down"
        title="Scroll down"
        className={`inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border-2 backdrop-blur-md onboarding-white-text transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] active:scale-95 ${surfaceClasses} ${
          showScrollDown ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
        }`}
      >
        <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2.25]" />
      </button>
    </div>
  );
};
