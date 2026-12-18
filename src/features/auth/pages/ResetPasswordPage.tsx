import React, { useEffect, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import {
  Lock,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';
import { useAuthContext } from '../../../app/providers/AuthProvider';
import { authService } from '../services/authService';
import { resetPasswordSchema, type ResetPasswordFormData } from '../types';
import { customZodResolver } from '../../../utils/zodResolver';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/feedback/LoadingSpinner';

export const ResetPasswordPage: React.FC = () => {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuthContext();
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');

  const [verifying, setVerifying] = useState(true);
  const [verifiedEmail, setVerifiedEmail] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormData>({
    resolver: customZodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    let active = true;

    const verify = async () => {
      if (!oobCode) {
        setCodeError('El enlace de recuperación es inválido o está incompleto.');
        setVerifying(false);
        return;
      }

      setVerifying(true);
      setCodeError(null);
      try {
        const email = await authService.verifyPasswordResetCode(oobCode);
        if (active) {
          setVerifiedEmail(email);
        }
      } catch (err: unknown) {
        if (active) {
          setCodeError(
            err instanceof Error
              ? err.message
              : 'El enlace de recuperación es inválido o ha expirado.'
          );
        }
      } finally {
        if (active) {
          setVerifying(false);
        }
      }
    };

    if (!isAuthLoading && !isAuthenticated) {
      verify();
    }

    return () => {
      active = false;
    };
  }, [oobCode, isAuthLoading, isAuthenticated]);

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!oobCode) return;
    setSubmitError(null);
    try {
      await authService.confirmPasswordReset(oobCode, data.password);
      setIsSuccess(true);
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'No se pudo actualizar tu contraseña. Inténtalo de nuevo.'
      );
    }
  };

  if (isAuthLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  if (verifying) {
    return (
      <div className="flex flex-col items-center justify-center py-12 space-y-4">
        <LoadingSpinner />
        <p className="text-xs text-gray-400">Verificando enlace de recuperación...</p>
      </div>
    );
  }

  if (codeError || !oobCode) {
    return (
      <div className="space-y-5 text-center">
        <div className="w-14 h-14 rounded-full bg-red-950/80 border border-red-500/50 flex items-center justify-center mx-auto text-red-400 shadow-lg shadow-red-500/20">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-black text-white">Enlace Inválido o Expirado</h2>
          <p className="text-xs text-gray-300 leading-relaxed">{codeError}</p>
        </div>
        <div className="flex flex-col gap-2.5 pt-2">
          <Link
            to="/forgot-password"
            className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 bg-[#E6196A] hover:bg-[#C8125B] text-white text-sm font-semibold rounded-xl shadow-lg shadow-[#E6196A]/25 transition-all"
          >
            <span>Solicitar un nuevo enlace</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/login"
            className="w-full inline-flex items-center justify-center space-x-2 py-2.5 px-4 bg-[#120E14] hover:bg-[#24111D] border border-[#8C124A]/40 text-xs text-gray-300 hover:text-white rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#FF5C9E]" />
            <span>Volver a Iniciar Sesión</span>
          </Link>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="space-y-5 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center mx-auto text-emerald-400 shadow-lg shadow-emerald-500/20">
          <CheckCircle2 className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-white">Contraseña Actualizada</h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            Tu contraseña se ha restablecido correctamente. Ya puedes ingresar al portal con tus nuevas credenciales.
          </p>
        </div>
        <Link
          to="/login"
          state={{ email: verifiedEmail || '' }}
          className="w-full inline-flex items-center justify-center space-x-2 py-3 px-4 bg-[#E6196A] hover:bg-[#C8125B] text-white text-sm font-semibold rounded-xl shadow-lg shadow-[#E6196A]/25 transition-all"
        >
          <span>Ir a Iniciar Sesión</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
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
          <span>Nueva Contraseña</span>
        </div>
        <h2 className="text-2xl font-black text-white tracking-wide">Crea tu Nueva Contraseña</h2>
        {verifiedEmail && (
          <p className="text-xs text-gray-400">
            Cuenta: <span className="text-[#FF5C9E] font-semibold">{verifiedEmail}</span>
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {submitError && (
          <div className="p-3 bg-red-950/60 border border-red-500/50 rounded-lg flex items-start space-x-2 text-red-300 text-xs animate-shake">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{submitError}</span>
          </div>
        )}

        <Input
          label="Nueva Contraseña"
          type="password"
          placeholder="••••••••"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.password?.message}
          autoFocus
          {...register('password')}
        />

        <Input
          label="Confirmar Contraseña"
          type="password"
          placeholder="••••••••"
          leftIcon={<Lock className="w-4 h-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2 py-3"
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="w-4 h-4" />}
        >
          Guardar Nueva Contraseña
        </Button>
      </form>
    </div>
  );
};
