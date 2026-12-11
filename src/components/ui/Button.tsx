import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#0A090C] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl cursor-pointer';

  const sizes = {
    sm: 'px-3.5 py-2 text-xs sm:text-sm',
    md: 'px-4.5 py-2.5 sm:px-5 sm:py-3 text-sm sm:text-base',
    lg: 'px-6 py-3.5 sm:px-7 sm:py-4 text-base sm:text-lg',
  };

  const variants = {
    primary:
      'bg-[#E6196A] text-white hover:bg-[#C8125B] focus:ring-[#E6196A] shadow-lg shadow-[#E6196A]/25 hover:shadow-[#E6196A]/45 active:scale-[0.98]',
    secondary:
      'bg-white text-[#0A090C] hover:bg-gray-100 focus:ring-white shadow-lg shadow-white/15 hover:shadow-white/25 font-bold active:scale-[0.98]',
    gold:
      'bg-white text-[#0A090C] hover:bg-gray-100 focus:ring-[#FF5C9E] shadow-lg shadow-[#E6196A]/20 font-bold active:scale-[0.98]',
    outline:
      'border border-[#E6196A]/45 bg-[#24111D]/45 text-[#FF7EB3] hover:bg-[#8C124A]/45 hover:border-[#E6196A] hover:text-white focus:ring-[#E6196A]',
    ghost:
      'text-gray-300 hover:text-white hover:bg-[#24111D]/70 focus:ring-[#8C124A]',
    danger:
      'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-md shadow-red-900/30',
  };

  return (
    <button
      className={`${baseStyles} ${sizes[size]} ${variants[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin text-current" />
      ) : leftIcon ? (
        <span className="mr-2 inline-flex items-center">{leftIcon}</span>
      ) : null}
      {children}
      {!isLoading && rightIcon && (
        <span className="ml-2 inline-flex items-center">{rightIcon}</span>
      )}
    </button>
  );
};
