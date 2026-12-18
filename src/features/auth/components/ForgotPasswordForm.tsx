import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, AlertCircle, Send, MailCheck, RefreshCw, ArrowLeft } from 'lucide-react';
import { useForgotPasswordForm } from '../hooks/useForgotPasswordForm';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';

export const ForgotPasswordForm: React.FC = () => {
  const {
    register,
    handleSubmit,
    errors,
    isSubmitting,
    authError,
    sentEmail,
    cooldown,
    isResending,
    handleResend,
    resetView,
  } = useForgotPasswordForm();

  if (sentEmail) {
    return (
      <div className="space-y-5">
        {authError && (
          <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-lg flex items-start space-x-2 text-red-300 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <div className="p-5 bg-[#120E14] border border-emerald-500/40 rounded-xl text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400 shadow-lg shadow-emerald-500/15">
            <MailCheck className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">Enlace Enviado</h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Si existe una cuenta asociada a{' '}
              <span className="text-[#FF5C9E] font-semibold break-all">{sentEmail}</span>, recibirás
              un correo con las instrucciones para restablecer tu contraseña.
            </p>
          </div>
          <p className="text-[11px] text-gray-400 bg-[#181018] border border-[#8C124A]/40 rounded-lg p-2.5">
            Revisa tu bandeja de entrada y también la carpeta de{' '}
            <strong className="text-gray-200">Spam / Correo no deseado</strong>.
          </p>
        </div>

        <div className="space-y-2.5">
          <Button
            type="button"
            variant="outline"
            className="w-full py-2.5 text-sm"
            onClick={handleResend}
            disabled={cooldown > 0 || isResending}
            isLoading={isResending}
            leftIcon={<RefreshCw className="w-4 h-4" />}
          >
            {cooldown > 0 ? `Reenviar correo en ${cooldown}s` : 'Reenviar correo de recuperación'}
          </Button>

          <Link
            to="/login"
            className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 bg-[#E6196A] hover:bg-[#C8125B] text-white text-sm font-semibold rounded-xl shadow-lg shadow-[#E6196A]/25 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a Iniciar Sesión</span>
          </Link>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={resetView}
              className="text-xs text-gray-400 hover:text-[#FF5C9E] hover:underline transition-colors cursor-pointer"
            >
              ¿Te equivocaste de correo? Probar con otro
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {authError && (
        <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-lg flex items-start space-x-2 text-red-300 text-xs animate-shake">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <span>{authError}</span>
        </div>
      )}

      <Input
        label="Correo Electrónico"
        type="email"
        placeholder="jugador@completosgaming.gg"
        leftIcon={<Mail className="w-4 h-4" />}
        error={errors.email?.message}
        autoFocus
        {...register('email')}
      />

      <Button
        type="submit"
        variant="primary"
        className="w-full mt-2 py-3"
        isLoading={isSubmitting}
        rightIcon={<Send className="w-4 h-4" />}
      >
        Enviar Enlace de Recuperación
      </Button>
    </form>
  );
};
