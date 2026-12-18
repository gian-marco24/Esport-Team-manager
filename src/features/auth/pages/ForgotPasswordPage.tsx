import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { KeyRound, ArrowLeft } from 'lucide-react';
import { useAuthContext } from '../../../app/providers/AuthProvider';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { LoadingSpinner } from '../../../components/feedback/LoadingSpinner';

export const ForgotPasswordPage: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-start">
        <Link
          to="/login"
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#120E14] hover:bg-[#24111D] border border-[#8C124A]/40 text-xs text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#FF5C9E]" />
          <span>Volver a Iniciar Sesión</span>
        </Link>
      </div>

      <div className="text-center space-y-1">
        <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-[#8C124A]/40 border border-[#E6196A]/30 rounded-full text-[11px] font-semibold text-[#FF5C9E] uppercase tracking-wider mb-2">
          <KeyRound className="w-3.5 h-3.5" />
          <span>Recuperación de Acceso</span>
        </div>
        <h2 className="text-2xl font-black text-white tracking-wide">Restablecer Contraseña</h2>
        <p className="text-xs text-gray-400">
          Ingresa tu correo electrónico registrado y te enviaremos un enlace para crear una nueva contraseña
        </p>
      </div>

      <ForgotPasswordForm />
    </div>
  );
};
