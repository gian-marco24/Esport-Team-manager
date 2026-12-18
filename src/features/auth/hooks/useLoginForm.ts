import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginSchema, type LoginFormData } from '../types';
import { authService } from '../services/authService';
import { useAuthContext } from '../../../app/providers/AuthProvider';
import { customZodResolver } from '../../../utils/zodResolver';

export const useLoginForm = () => {
  const [authError, setAuthError] = useState<string | null>(null);
  const { setUser } = useAuthContext();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as { from?: { pathname?: string }; email?: string } | null;
  const from = locationState?.from?.pathname || '/dashboard';
  const prefilledEmail = locationState?.email || '';

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: customZodResolver(loginSchema),
    defaultValues: {
      email: prefilledEmail,
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setAuthError(null);
    try {
      const user = await authService.login(data);
      setUser(user);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Ocurrió un error inesperado al iniciar sesión.';
      setAuthError(message);
    }
  };

  return {
    register,
    handleSubmit: handleSubmit(onSubmit),
    watch,
    errors,
    isSubmitting,
    authError,
  };
};
