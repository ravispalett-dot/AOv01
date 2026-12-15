import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

interface ScrollToTopButtonProps {
  variant?: 'default' | 'public-profile' | 'awards' | 'mart';
  hasMobileBottomNav?: boolean;
}

export const ScrollToTopButton: React.FC<ScrollToTopButtonProps> = ({
  variant = 'default',
  hasMobileBottomNav = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 140);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Explicit hex colors + onboarding-white-text ensure crisp contrast across light & dark surfaces
  const surfaceClasses =
    variant === 'public-profile'
      ? 'bg-[#081A54] hover:bg-[#0D287A] border-[#E8B844]/75 text-[#FCE28E] hover:text-[#FFFFFF] shadow-[0_12px_28px_-8px_rgba(4,13,43,0.65)]'
      : variant === 'awards'
      ? 'bg-[#340510] hover:bg-[#4A0818] border-[#FDE68A]/55 text-[#FDE68A] hover:text-[#FFFFFF] shadow-[0_12px_28px_-8px_rgba(25,2,8,0.65)]'
      : variant === 'mart'
      ? 'bg-[#121211] hover:bg-[#292524] border-[#D6D3D1]/45 text-[#FAF9F6] hover:text-[#FFFFFF] shadow-[0_12px_28px_-8px_rgba(18,18,17,0.5)]'
      : 'bg-[#0B1E38] hover:bg-[#13305A] border-[#38BDF8]/45 text-[#FFFFFF] hover:text-[#FFFFFF] shadow-[0_12px_28px_-8px_rgba(11,30,56,0.55)]';

  const positionClasses = hasMobileBottomNav
    ? 'bottom-[76px] right-4 md:bottom-6 md:right-6'
    : 'bottom-5 right-4 sm:bottom-6 sm:right-6';

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      aria-label="Scroll to top"
      title="Back to top"
      className={`print:hidden fixed ${positionClasses} z-[85] inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border-2 backdrop-blur-md onboarding-white-text transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] active:scale-95 ${surfaceClasses} ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto hover:-translate-y-0.5'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <ArrowUp className="h-5 w-5 stroke-[2.25]" />
    </button>
  );
};
