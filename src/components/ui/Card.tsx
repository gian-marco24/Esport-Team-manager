import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'none' | 'purple' | 'gold' | 'magenta' | 'white';
}

export const Card: React.FC<CardProps> = ({ children, className = '', glow = 'none' }) => {
  const glowStyles = {
    none: '',
    purple: 'hover:shadow-[0_0_25px_rgba(18,179,91,0.28)] border-[#12B35B]/40',
    magenta: 'hover:shadow-[0_0_25px_rgba(18,179,91,0.28)] border-[#12B35B]/40',
    gold: 'hover:shadow-[0_0_25px_rgba(114,253,0,0.25)] border-[#72FD00]/40',
    white: 'hover:shadow-[0_0_25px_rgba(255,255,255,0.16)] border-white/25',
  };

  return (
    <div
      className={`bg-[#111B15]/75 border border-[#126B3F]/35 backdrop-blur-md rounded-2xl p-5 sm:p-6 transition-all duration-300 ${glowStyles[glow]} ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <div className={`mb-4 pb-3 border-b border-[#126B3F]/35 ${className}`}>{children}</div>;

export const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h3 className={`text-lg sm:text-xl font-bold text-[#72FD00] ${className}`}>{children}</h3>;
