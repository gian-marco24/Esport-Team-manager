import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '../types';
import { authService } from '../services/authService';
import { customZodResolver } from '../../../utils/zodResolver';

const RESEND_COOLDOWN_SECONDS = 60;

export const useForgotPasswordForm = () => {
  const location = useLocation();
  const prefilledEmail = (location.state as { email?: string } | null)?.email || '';

  const [authError, setAuthError] = useState<string | null>(null);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState<number>(0);
  const [isResending, setIsResending] = useState<boolean>(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormData>({
    resolver: customZodResolver(forgotPasswordSchema),
    defaultValues: {
      email: prefilledEmail,
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setAuthError(null);
    try {
      const cleanEmail = data.email.trim();
      await authService.sendPasswordReset(cleanEmail);
      setSentEmail(cleanEmail);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Ocurrió un error inesperado al enviar el correo de recuperación.';
      setAuthError(message);
    }
  };

  const handleResend = async () => {
    if (!sentEmail || cooldown > 0 || isResending) return;
    setAuthError(null);
    setIsResending(true);
    try {
      await authService.sendPasswordReset(sentEmail);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'No se pudo reenviar el correo de recuperación.';
      setAuthError(message);
    } finally {
      setIsResending(false);
    }
  };

  const resetView = () => {
    setSentEmail(null);
    setAuthError(null);
    setCooldown(0);
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    errors,
    isSubmitting,
    authError,
    sentEmail,
    cooldown,
    isResending,
    handleResend,
    resetView,
  };
};
