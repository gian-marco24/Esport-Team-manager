import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Completos Gaming - Official Team Portal',
  '/login': 'Iniciar Sesión - Completos Gaming',
  '/register': 'Registro Privado - Completos Gaming',
  '/forgot-password': 'Restablecer Contraseña - Completos Gaming',
  '/reset-password': 'Nueva Contraseña - Completos Gaming',
  '/dashboard': 'Visión General - Completos Gaming',
  '/dashboard/team': 'Plantilla & Roles - Completos Gaming',
  '/dashboard/scrims': 'Scrims & Torneos - Completos Gaming',
  '/dashboard/scrims/new': 'Nuevo Resultado - Completos Gaming',
  '/dashboard/vods': 'VODs & Estudio - Completos Gaming',
  '/dashboard/schedule': 'Calendario & Entrenos - Completos Gaming',
  '/dashboard/calendar': 'Calendario & Entrenos - Completos Gaming',
  '/dashboard/calendario': 'Calendario & Entrenos - Completos Gaming',
  '/dashboard/routines': 'Check-in Rutina - Completos Gaming',
  '/dashboard/profile': 'Mi Perfil - Completos Gaming',
  '/dashboard/perfil': 'Mi Perfil - Completos Gaming',
  '/dashboard/notes': 'Estrategias & Notas - Completos Gaming',
  '/dashboard/stats': 'Estadísticas & Análisis - Completos Gaming',
};

export const useDynamicTitle = () => {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname;

    let title = ROUTE_TITLES[pathname];

    if (!title) {
      if (pathname.startsWith('/dashboard/scrims/edit/')) {
        title = 'Editar Resultado - Completos Gaming';
      } else if (pathname.startsWith('/dashboard/vods/')) {
        title = 'Detalle de VOD - Completos Gaming';
      } else if (pathname.startsWith('/dashboard')) {
        title = 'Dashboard - Completos Gaming';
      } else {
        title = 'Completos Gaming - Official Team Portal';
      }
    }

    document.title = title;
  }, [location]);
};
