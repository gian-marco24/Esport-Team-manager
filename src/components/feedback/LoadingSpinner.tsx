import React from 'react';

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Cargando...' }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-6 space-y-4">
      <div className="relative w-16 h-16">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full border-4 border-t-[#E6196A] border-r-transparent border-b-white border-l-transparent animate-spin"></div>
        {/* Inner core with Completos Gaming logo */}
        <div className="absolute inset-2 rounded-full bg-[#181018] border border-[#E6196A]/30 flex items-center justify-center p-1.5 shadow-inner">
          <img src="/logo.png" alt="Completos Gaming" className="w-full h-full object-contain" />
        </div>
      </div>
      {label && <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold animate-pulse">{label}</p>}
    </div>
  );
};
