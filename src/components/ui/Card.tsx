import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'none' | 'purple' | 'gold' | 'magenta' | 'white';
}

export const Card: React.FC<CardProps> = ({ children, className = '', glow = 'none' }) => {
  const glowStyles = {
    none: '',
    purple: 'hover:shadow-[0_0_25px_rgba(230,25,106,0.28)] border-[#E6196A]/40',
    magenta: 'hover:shadow-[0_0_25px_rgba(230,25,106,0.28)] border-[#E6196A]/40',
    gold: 'hover:shadow-[0_0_25px_rgba(255,92,158,0.25)] border-[#FF5C9E]/40',
    white: 'hover:shadow-[0_0_25px_rgba(255,255,255,0.16)] border-white/25',
  };

  return (
    <div
      className={`bg-[#181018]/75 border border-[#8C124A]/35 backdrop-blur-md rounded-2xl p-5 sm:p-6 transition-all duration-300 ${glowStyles[glow]} ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <div className={`mb-4 pb-3 border-b border-[#8C124A]/35 ${className}`}>{children}</div>;

export const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <h3 className={`text-lg sm:text-xl font-bold text-[#FF5C9E] ${className}`}>{children}</h3>;
