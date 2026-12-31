import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Najlepszys - Official Team Portal',
  '/login': 'Iniciar Sesión - Najlepszys',
  '/register': 'Registro Privado - Najlepszys',
  '/forgot-password': 'Restablecer Contraseña - Najlepszys',
  '/reset-password': 'Nueva Contraseña - Najlepszys',
  '/dashboard': 'Visión General - Najlepszys',
  '/dashboard/team': 'Plantilla & Roles - Najlepszys',
  '/dashboard/scrims': 'Scrims & Torneos - Najlepszys',
  '/dashboard/scrims/new': 'Nuevo Resultado - Najlepszys',
  '/dashboard/vods': 'VODs & Estudio - Najlepszys',
  '/dashboard/schedule': 'Calendario & Entrenos - Najlepszys',
  '/dashboard/calendar': 'Calendario & Entrenos - Najlepszys',
  '/dashboard/calendario': 'Calendario & Entrenos - Najlepszys',
  '/dashboard/routines': 'Check-in Rutina - Najlepszys',
  '/dashboard/profile': 'Mi Perfil - Najlepszys',
  '/dashboard/perfil': 'Mi Perfil - Najlepszys',
  '/dashboard/notes': 'Estrategias & Notas - Najlepszys',
  '/dashboard/stats': 'Estadísticas & Análisis - Najlepszys',
};

export const useDynamicTitle = () => {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname;

    let title = ROUTE_TITLES[pathname];

    if (!title) {
      if (pathname.startsWith('/dashboard/scrims/edit/')) {
        title = 'Editar Resultado - Najlepszys';
      } else if (pathname.startsWith('/dashboard/vods/')) {
        title = 'Detalle de VOD - Najlepszys';
      } else if (pathname.startsWith('/dashboard')) {
        title = 'Dashboard - Najlepszys';
      } else {
        title = 'Najlepszys - Official Team Portal';
      }
    }

    document.title = title;
  }, [location]);
};
