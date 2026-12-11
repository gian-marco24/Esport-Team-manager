import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'purple' | 'gold' | 'magenta' | 'white' | 'dark' | 'outline' | 'success' | 'danger' | 'emerald' | 'blue';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'purple', className = '' }) => {
  const variantStyles = {
    purple: 'bg-[#8C124A]/55 text-[#FF7EB3] border border-[#E6196A]/45',
    magenta: 'bg-[#8C124A]/55 text-[#FF7EB3] border border-[#E6196A]/45',
    gold: 'bg-white/12 text-white border border-white/35',
    white: 'bg-white/12 text-white border border-white/35',
    dark: 'bg-[#0A090C] text-gray-300 border border-[#24111D]',
    outline: 'border border-gray-600 text-gray-300',
    success: 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30',
    danger: 'bg-red-950/60 text-red-400 border border-red-500/30',
    emerald: 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30',
    blue: 'bg-blue-950/60 text-blue-400 border border-blue-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-0.5 sm:py-1 rounded-full text-xs font-bold uppercase tracking-wider ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
