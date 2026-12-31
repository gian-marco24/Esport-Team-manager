import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Plus,
  Filter,
} from 'lucide-react';
import type { CalendarEvent, EventType } from '../types';
import { EVENT_TYPES_CONFIG } from '../types';
import { Button } from '../../../components/ui/Button';

interface CalendarGridProps {
  eventsByDate: Record<string, CalendarEvent[]>;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onOpenAddModal: (date?: string) => void;
  selectedTypeFilter: EventType | 'all';
  onFilterChange: (type: EventType | 'all') => void;
}

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEKDAY_NAMES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

const formatLocalDateString = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const CalendarGrid: React.FC<CalendarGridProps> = ({
  eventsByDate,
  selectedDate,
  onSelectDate,
  onOpenAddModal,
  selectedTypeFilter,
  onFilterChange,
}) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    onSelectDate(formatLocalDateString(today));
  };

  // Generar la matriz de días para el mes actual
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);

  // Ajustar día de la semana (0 = Lunes, 6 = Domingo)
  let startingDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startingDayOfWeek === -1) startingDayOfWeek = 6;

  const totalDaysInMonth = lastDayOfMonth.getDate();

  // Días del mes anterior para rellenar
  const prevMonthLastDay = new Date(year, month, 0).getDate();
  const prevMonthDays: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean }> = [];
  for (let i = startingDayOfWeek - 1; i >= 0; i--) {
    const dayNum = prevMonthLastDay - i;
    const prevDate = new Date(year, month - 1, dayNum);
    const dateStr = formatLocalDateString(prevDate);
    prevMonthDays.push({ dateStr, dayNum, isCurrentMonth: false });
  }

  // Días del mes actual
  const currentMonthDays: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean }> = [];
  for (let i = 1; i <= totalDaysInMonth; i++) {
    const dateObj = new Date(year, month, i);
    const dateStr = formatLocalDateString(dateObj);
    currentMonthDays.push({ dateStr, dayNum: i, isCurrentMonth: true });
  }

  // Días del siguiente mes para completar la cuadrícula de 35 o 42 días
  const totalCellsSoFar = prevMonthDays.length + currentMonthDays.length;
  const remainingCells = totalCellsSoFar > 35 ? 42 - totalCellsSoFar : 35 - totalCellsSoFar;
  const nextMonthDays: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean }> = [];
  for (let i = 1; i <= remainingCells; i++) {
    const nextDate = new Date(year, month + 1, i);
    const dateStr = formatLocalDateString(nextDate);
    nextMonthDays.push({ dateStr, dayNum: i, isCurrentMonth: false });
  }

  const allCalendarDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];
  const todayStr = formatLocalDateString(new Date());

  return (
    <div className="bg-[#0D1410] border border-[#182D20] rounded-2xl p-3.5 sm:p-6 shadow-xl flex flex-col space-y-3.5 sm:space-y-4 h-full">
      {/* HEADER CALENDARIO */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-[#182D20] pb-3.5 sm:pb-4">
        {/* Título de Mes & Navegación */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#126B3F]/60 border border-[#12B35B]/40 flex items-center justify-center text-[#72FD00] shrink-0">
            <CalendarIcon className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg sm:text-2xl font-black text-white tracking-wide">
              {MONTH_NAMES[month]} <span className="text-[#72FD00]">{year}</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-gray-400 font-medium truncate">Calendario Oficial de Entrenamientos & Competencias</p>
          </div>
        </div>

        {/* Botones Controles */}
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" onClick={handlePrevMonth} className="p-2.5 border border-[#12B35B]/20">
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300" />
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleToday}
            className="text-xs sm:text-sm font-semibold px-4 py-1.5 bg-[#182D20] hover:bg-[#126B3F]"
          >
            Hoy
          </Button>
          <Button variant="ghost" size="sm" onClick={handleNextMonth} className="p-2.5 border border-[#12B35B]/20">
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 text-gray-300" />
          </Button>
        </div>
      </div>

      {/* FILTROS DE CATEGORÍA */}
      <div className="flex items-center flex-wrap gap-1.5 sm:gap-2 pb-1">
        <div className="flex items-center space-x-1.5 pr-2 border-r border-[#182D20] text-xs sm:text-sm text-gray-400 font-medium shrink-0">
          <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#72FD00]" />
          <span>Filtro:</span>
        </div>

        <button
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all shrink-0 border ${
            selectedTypeFilter === 'all'
              ? 'bg-[#12B35B] text-white border-[#72FD00] shadow-md shadow-[#12B35B]/30'
              : 'bg-[#182D20]/60 text-gray-400 border-transparent hover:text-white hover:bg-[#182D20]'
          }`}
        >
          Todos
        </button>

        {(Object.keys(EVENT_TYPES_CONFIG) as EventType[]).map((typeKey) => {
          const cfg = EVENT_TYPES_CONFIG[typeKey];
          const isSelected = selectedTypeFilter === typeKey;

          return (
            <button
              key={typeKey}
              onClick={() => onFilterChange(typeKey)}
              className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all shrink-0 flex items-center space-x-1.5 border ${
                isSelected
                  ? `${cfg.badgeBg} ${cfg.badgeText} ${cfg.badgeBorder} shadow-sm font-bold`
                  : 'bg-[#080B09]/50 text-gray-400 border-[#182D20] hover:text-gray-200'
              }`}
            >
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full shrink-0" style={{ backgroundColor: cfg.dotColor }} />
              <span>{cfg.label}</span>
            </button>
          );
        })}
      </div>

      {/* CUADRÍCULA DEL CALENDARIO */}
      <div className="flex-1 sm:min-h-[500px] flex flex-col">
        {/* Cabecera Días de la Semana */}
        <div className="grid grid-cols-7 text-center border-b border-[#182D20] pb-2 mb-2">
          {WEEKDAY_NAMES.map((name) => (
            <div key={name} className="text-[11px] sm:text-sm font-bold text-gray-400 uppercase tracking-wider">
              {name}
            </div>
          ))}
        </div>

        {/* Matriz de Días */}
        <div className="grid grid-cols-7 auto-rows-fr gap-1 sm:gap-2 flex-1">
          {allCalendarDays.map((cell) => {
            const isToday = cell.dateStr === todayStr;
            const isSelected = cell.dateStr === selectedDate;
            const dayEvents = eventsByDate[cell.dateStr] || [];

            return (
              <div
                key={cell.dateStr}
                onClick={() => onSelectDate(cell.dateStr)}
                className={`group relative p-1 sm:p-2.5 rounded-lg sm:rounded-xl border flex flex-col justify-between transition-all cursor-pointer min-h-[54px] sm:min-h-[105px] 2xl:min-h-[125px] ${
                  !cell.isCurrentMonth
                    ? 'bg-[#080B09]/40 border-[#182D20]/40 text-gray-600 hover:border-[#12B35B]/30'
                    : isSelected
                    ? 'bg-[#182D20]/90 border-[#72FD00] shadow-lg shadow-[#12B35B]/20 ring-1 ring-[#72FD00]/50'
                    : isToday
                    ? 'bg-[#126B3F]/30 border-[#12B35B] text-white'
                    : 'bg-[#080B09]/80 border-[#182D20] hover:bg-[#182D20]/50 hover:border-[#12B35B]/40 text-gray-300'
                }`}
              >
                {/* Header del Día */}
                <div className="flex items-center justify-center sm:justify-between">
                  <span
                    className={`text-xs sm:text-sm font-bold px-1.5 sm:px-2 py-0.5 rounded-md ${
                      isToday
                        ? 'bg-[#12B35B] text-white shadow-sm'
                        : isSelected
                        ? 'text-[#72FD00] font-black'
                        : cell.isCurrentMonth
                        ? 'text-gray-300'
                        : 'text-gray-600'
                    }`}
                  >
                    {cell.dayNum}
                  </span>

                  {/* Botón flotante para agregar evento directo en este día (solo desktop) */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenAddModal(cell.dateStr);
                    }}
                    title="Agregar evento este día"
                    className="hidden sm:inline-flex opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-lg bg-[#126B3F] hover:bg-[#12B35B] text-white"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Lista de Eventos en este Día (Desktop) */}
                <div className="hidden sm:flex space-y-1 my-1 overflow-hidden flex-1 flex-col justify-start">
                  {dayEvents.slice(0, 2).map((evt) => {
                    const cfg = EVENT_TYPES_CONFIG[evt.type] || EVENT_TYPES_CONFIG.other;
                    return (
                      <div
                        key={evt.id}
                        className={`px-2 py-0.5 rounded text-[11px] truncate font-medium border flex items-center space-x-1.5 ${cfg.badgeBg} ${cfg.badgeText} ${cfg.badgeBorder}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: cfg.dotColor }} />
                        <span className="truncate">{evt.title}</span>
                      </div>
                    );
                  })}

                  {dayEvents.length > 2 && (
                    <div className="text-[10px] sm:text-xs text-[#72FD00] font-bold px-1">
                      +{dayEvents.length - 2} más
                    </div>
                  )}
                </div>

                {/* Puntos indicadores de eventos (siempre centrados en móvil, abajo en desktop) */}
                {dayEvents.length > 0 && (
                  <div className="flex items-center justify-center sm:justify-start flex-wrap gap-1 pt-0.5">
                    {dayEvents.slice(0, 4).map((evt) => (
                      <span
                        key={evt.id}
                        className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
                        style={{ backgroundColor: EVENT_TYPES_CONFIG[evt.type]?.dotColor || '#12B35B' }}
                      />
                    ))}
                    {dayEvents.length > 4 && (
                      <span className="sm:hidden text-[9px] font-bold text-[#72FD00]">+</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
