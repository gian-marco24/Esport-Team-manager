import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { COMPLETOS_GAMING_TEAM } from '../features/teams/config/currentTeam.config';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#0A090C] flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#8C124A]/25 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[300px] h-[300px] bg-[#E6196A]/18 rounded-full blur-[120px] pointer-events-none" />

      {/* Brand logo header */}
      <div className="mb-6 text-center z-10">
        <Link to="/" className="inline-flex items-center space-x-3 group">
          <div className="w-14 h-14 rounded-xl bg-[#24111D]/70 border border-[#E6196A]/50 flex items-center justify-center shadow-lg shadow-[#E6196A]/30 p-1.5 group-hover:scale-105 transition-transform duration-300">
            <img src="/logo.png" alt={COMPLETOS_GAMING_TEAM.name} className="w-full h-full object-contain" />
          </div>
          <div className="text-left">
            <h1 className="text-2xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-[#FF85B8] to-[#E6196A]">
              {COMPLETOS_GAMING_TEAM.name}
            </h1>
            <p className="text-xs text-gray-400 flex items-center gap-1 font-medium">
              <Sparkles className="w-3 h-3 text-[#FF5C9E]" /> Team Management System
            </p>
          </div>
        </Link>
      </div>

      {/* Form card container */}
      <div className="w-full max-w-xl bg-[#181018]/80 border border-[#E6196A]/35 backdrop-blur-xl rounded-2xl p-6 sm:p-8 shadow-2xl shadow-black/80 z-10">
        <Outlet />
      </div>

      {/* Footer copyright */}
      <div className="mt-8 text-center text-xs text-gray-500 z-10">
        <p>© {new Date().getFullYear()} {COMPLETOS_GAMING_TEAM.name} Esports. Todos los derechos reservados.</p>
      </div>
    </div>
  );
};
