import React, { useMemo, useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Check,
  CheckCircle2,
  Dumbbell,
  ChevronDown,
  Lock,
} from 'lucide-react';
import type { Routine, UserRoutineMonthCheckIn } from '../types';
import type { TeamMember } from '../../teams/types';
import { Badge } from '../../../components/ui/Badge';

interface RoutineCheckInGridProps {
  selectedUser: TeamMember | { id: string; displayName: string; teamRole?: string } | null;
  routines: Routine[];
  activeRoutine: Routine | null;
  yearMonth: string; // "YYYY-MM"
  onYearMonthChange: (nextYm: string) => void;
  monthCheckIn: UserRoutineMonthCheckIn;
  onToggleCheckIn: (exerciseId: string, day: number) => void;
  onAssignRoutineToUserMonth?: (routineId: string) => void;
  canAssignRoutine: boolean;
  isSelfView: boolean;
}

export const RoutineCheckInGrid: React.FC<RoutineCheckInGridProps> = ({
  selectedUser,
  routines,
  activeRoutine,
  yearMonth,
  onYearMonthChange,
  monthCheckIn,
  onToggleCheckIn,
  onAssignRoutineToUserMonth,
  canAssignRoutine,
  isSelfView,
}) => {
  // Parse year and month
  const [yearStr, monthStr] = yearMonth.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10); // 1-12

  // Days in month
  const daysInMonth = new Date(year, month, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Determine current day if looking at the current active month
  const now = new Date();
  const isCurrentRealMonth = now.getFullYear() === year && now.getMonth() + 1 === month;
  const currentRealDay = now.getDate();

  // Mobile selected day state
  const [mobileDay, setMobileDay] = useState<number>(() => (isCurrentRealMonth ? currentRealDay : 1));

  useEffect(() => {
    setMobileDay(isCurrentRealMonth ? currentRealDay : 1);
  }, [yearMonth, isCurrentRealMonth, currentRealDay]);

  const safeMobileDay = Math.min(Math.max(1, mobileDay), daysInMonth);

  // Spanish month names
  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];
  const currentMonthName = monthNames[month - 1] || 'Mes';

  const handlePrevMonth = () => {
    let nextY = year;
    let nextM = month - 1;
    if (nextM < 1) {
      nextM = 12;
      nextY -= 1;
    }
    onYearMonthChange(`${nextY}-${String(nextM).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    let nextY = year;
    let nextM = month + 1;
    if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    onYearMonthChange(`${nextY}-${String(nextM).padStart(2, '0')}`);
  };

  // Group exercises by category
  const groupedExercises = useMemo(() => {
    if (!activeRoutine) return {};
    const groups: Record<string, typeof activeRoutine.exercises> = {};
    activeRoutine.exercises.forEach((ex) => {
      const cat = ex.category || 'GENERAL';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(ex);
    });
    return groups;
  }, [activeRoutine]);

  // Total check-ins calculation
  const totalPossibleChecks = (activeRoutine?.exercises.length || 0) * daysInMonth;
  let totalChecked = 0;
  if (activeRoutine) {
    activeRoutine.exercises.forEach((ex) => {
      const dayMap = monthCheckIn.checkIns[ex.id] || {};
      Object.values(dayMap).forEach((val) => {
        if (val) totalChecked += 1;
      });
    });
  }

  const completionPercentage =
    totalPossibleChecks > 0 ? Math.round((totalChecked / totalPossibleChecks) * 100) : 0;

  return (
    <div className="bg-[#0D1410] border border-[#182D20] rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 flex flex-col">
      {/* Grid Top Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-[#182D20]">
        {/* Left: User & Routine Info */}
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-black text-white flex items-center gap-1.5">
              <span>Registro de Check-in:</span>
              <strong className="text-[#72FD00]">
                {isSelfView ? 'Yo (Mis Registros)' : selectedUser?.displayName || 'Integrante'}
              </strong>
            </span>
            {selectedUser?.teamRole && (
              <Badge variant="purple" className="text-xs px-2 py-0.5 font-bold">
                {selectedUser.teamRole}
              </Badge>
            )}
            {!isSelfView && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gray-400 bg-[#080B09] px-2 py-0.5 rounded-md border border-[#126B3F]/60">
                <Lock className="w-3 h-3 text-amber-400" />
                <span>Modo Lectura</span>
              </span>
            )}
          </div>
          <p className="text-xs text-gray-400">
            {isSelfView
              ? 'Marca los ejercicios completados en cada día del mes. Los datos se guardan en tiempo real.'
              : 'Visualizando el progreso del jugador en modo lectura. Solo el jugador puede marcar sus ejercicios.'}
          </p>
        </div>

        {/* Center/Right Controls: Routine Selector for this player + Month Navigator */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Routine Selector Dropdown (Entire container is interactive with seamless styling) */}
          {canAssignRoutine && routines.length > 0 ? (
            <div className="relative group flex items-center bg-[#080B09] hover:bg-[#121C16] border border-[#126B3F]/80 hover:border-[#72FD00] rounded-xl px-3.5 py-2 transition-all shadow-md cursor-pointer">
              <Dumbbell className="w-4 h-4 text-[#72FD00] mr-2.5 shrink-0 pointer-events-none group-hover:scale-110 transition-transform" />
              <div className="flex flex-col pr-6 min-w-[170px] sm:min-w-[210px] pointer-events-none">
                <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold leading-none mb-1">
                  Rutina del Mes (Coach / CEO)
                </span>
                <span className="text-xs sm:text-sm font-black text-white truncate line-clamp-1">
                  {activeRoutine?.title || routines[0]?.title || 'Seleccionar Rutina'}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-[#72FD00] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none group-hover:translate-y-[-40%] transition-transform" />
              <select
                value={activeRoutine?.id || routines[0]?.id}
                onChange={(e) => onAssignRoutineToUserMonth?.(e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-sm"
                title="Cambiar rutina asignada al jugador"
              >
                {routines.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#0D1410] text-white py-2">
                    {r.title} ({r.exercises.length} ejercicios)
                  </option>
                ))}
              </select>
            </div>
          ) : activeRoutine ? (
            <div className="flex items-center space-x-2 bg-[#080B09] border border-[#126B3F]/60 rounded-xl px-3.5 py-2">
              <Dumbbell className="w-4 h-4 text-[#72FD00] shrink-0" />
              <div className="flex flex-col min-w-[140px] max-w-[220px]">
                <span className="text-[9px] uppercase tracking-wider text-gray-400 font-bold leading-none mb-1">
                  Rutina Asignada
                </span>
                <span className="text-xs sm:text-sm font-black text-white truncate" title={activeRoutine.title}>
                  {activeRoutine.title}
                </span>
              </div>
            </div>
          ) : null}

          {/* Month Selector */}
          <div className="flex items-center space-x-1.5 bg-[#080B09] border border-[#126B3F]/60 rounded-xl p-1.5">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-[#182D20] text-gray-300 hover:text-white transition-colors cursor-pointer"
              title="Mes anterior"
            >
              <ChevronLeft className="w-4.5 h-4.5" />
            </button>
            <div className="px-3 text-center">
              <span className="text-sm font-black text-white block">
                {currentMonthName} {year}
              </span>
            </div>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-[#182D20] text-gray-300 hover:text-white transition-colors cursor-pointer"
              title="Mes siguiente"
            >
              <ChevronRight className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex items-center space-x-2.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#126B3F]/40 to-[#182D20]/40 border border-[#12B35B]/40 text-xs sm:text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold">
                Cumplimiento Mes
              </span>
              <span className="text-sm font-black text-white font-mono">
                {completionPercentage}%{' '}
                <span className="text-xs text-gray-400 font-normal">
                  ({totalChecked}/{totalPossibleChecks})
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Daily Check-in View (replaces cramped Excel table on phones) */}
      <div className="md:hidden space-y-3.5">
        {/* Day Navigator Bar */}
        <div className="bg-[#080B09] border border-[#182D20] rounded-2xl p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileDay((d) => Math.max(1, d - 1))}
              disabled={safeMobileDay <= 1}
              className="p-2 rounded-xl bg-[#0D1410] border border-[#182D20] text-gray-300 hover:text-white disabled:opacity-40"
              aria-label="Día anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="text-center">
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-sm font-black text-white">
                  Día {safeMobileDay} de {currentMonthName}
                </span>
                {isCurrentRealMonth && safeMobileDay === currentRealDay && (
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-[#126B3F] text-[#72FD00]">
                    Hoy
                  </span>
                )}
              </div>
              {activeRoutine && (
                <p className="text-[11px] text-gray-400">
                  {activeRoutine.exercises.filter((ex) => Boolean(monthCheckIn.checkIns[ex.id]?.[safeMobileDay])).length} /{' '}
                  {activeRoutine.exercises.length} ejercicios completados
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileDay((d) => Math.min(daysInMonth, d + 1))}
              disabled={safeMobileDay >= daysInMonth}
              className="p-2 rounded-xl bg-[#0D1410] border border-[#182D20] text-gray-300 hover:text-white disabled:opacity-40"
              aria-label="Día siguiente"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Horizontal Day Pills Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {daysArray.map((d) => {
              const isSelected = d === safeMobileDay;
              const isToday = isCurrentRealMonth && d === currentRealDay;
              const hasAnyCheck = activeRoutine?.exercises.some((ex) => Boolean(monthCheckIn.checkIns[ex.id]?.[d]));
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setMobileDay(d)}
                  className={`min-w-[36px] h-9 rounded-xl text-xs font-mono font-bold flex flex-col items-center justify-center shrink-0 transition-all border ${
                    isSelected
                      ? 'bg-[#12B35B] text-white border-[#72FD00] shadow-md'
                      : isToday
                      ? 'bg-[#126B3F]/40 text-[#72FD00] border-[#12B35B]'
                      : 'bg-[#0D1410] text-gray-400 border-[#182D20]'
                  }`}
                >
                  <span>{d}</span>
                  {hasAnyCheck && (
                    <span className={`w-1.5 h-1.5 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-[#72FD00]'}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grouped Exercises List for Selected Day */}
        {!activeRoutine || Object.keys(groupedExercises).length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500 italic bg-[#080B09] border border-[#182D20] rounded-2xl">
            No hay ejercicios configurados en la rutina seleccionada.
          </div>
        ) : (
          <div className="space-y-3">
            {Object.entries(groupedExercises).map(([category, exList]) => (
              <div key={category} className="rounded-2xl border border-[#182D20] bg-[#080B09] overflow-hidden">
                <div className="bg-gradient-to-r from-[#12633B] to-[#135333] py-2 px-3.5 border-b border-[#12B35B]/40 flex items-center space-x-2 text-xs font-black text-[#72FD00] uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-[#72FD00] shrink-0" />
                  <span className="truncate">{category}</span>
                </div>
                <div className="divide-y divide-[#182D20]/60">
                  {exList.map((ex) => {
                    const isChecked = Boolean(monthCheckIn.checkIns[ex.id]?.[safeMobileDay]);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        disabled={!isSelfView}
                        onClick={() => {
                          if (isSelfView) onToggleCheckIn(ex.id, safeMobileDay);
                        }}
                        className={`w-full p-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                          isChecked ? 'bg-[#126B3F]/15' : 'bg-[#080B09]'
                        } ${isSelfView ? 'active:bg-[#182D20]' : 'cursor-default'}`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-semibold leading-snug ${isChecked ? 'text-white' : 'text-gray-200'}`}>
                            {ex.name}
                          </p>
                          {ex.target && (
                            <span className="inline-block mt-1 text-[11px] text-[#72FD00] font-mono px-1.5 py-0.5 bg-[#121C16] rounded border border-[#126B3F]/40">
                              {ex.target}
                            </span>
                          )}
                        </div>
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                            isChecked
                              ? 'bg-gradient-to-br from-[#72FD00] to-[#0FA357] text-black shadow-md font-black'
                              : isSelfView
                              ? 'bg-[#0D1410] border-2 border-[#126B3F]'
                              : 'bg-[#0D1410]/50 border border-[#126B3F]/40'
                          }`}
                        >
                          {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main Custom Excel Table Container (Tablet / Desktop) */}
      <div className="hidden md:flex relative rounded-2xl border border-[#182D20] bg-[#080B09] overflow-hidden shadow-inner flex-col">
        <div className="overflow-x-auto select-none no-scrollbar">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            {/* Table Header: Day columns */}
            <thead>
              <tr className="bg-[#121C16] border-b border-[#182D20] text-xs font-black text-gray-300 uppercase tracking-wider">
                <th className="sticky left-0 z-20 bg-[#121C16] p-3.5 min-w-[260px] sm:min-w-[300px] border-r border-[#182D20] text-white">
                  EJERCICIOS / DÍAS
                </th>
                {daysArray.map((d) => {
                  const isToday = isCurrentRealMonth && d === currentRealDay;
                  return (
                    <th
                      key={d}
                      className={`py-2 px-1 text-center min-w-[38px] sm:min-w-[42px] font-mono border-r border-[#182D20]/60 transition-colors ${
                        isToday
                          ? 'bg-[#126B3F] text-[#72FD00] font-black ring-1 ring-[#72FD00]/50'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <span>{d}</span>
                    </th>
                  );
                })}
              </tr>
            </thead>

            {/* Table Body: Grouped Categories and Exercises */}
            <tbody>
              {!activeRoutine || Object.keys(groupedExercises).length === 0 ? (
                <tr>
                  <td
                    colSpan={daysInMonth + 1}
                    className="p-10 text-center text-sm text-gray-500 italic"
                  >
                    No hay ejercicios configurados en la rutina seleccionada.
                  </td>
                </tr>
              ) : (
                Object.entries(groupedExercises).map(([category, exList]) => (
                  <React.Fragment key={category}>
                    {/* Category Header Row (Sticky Left Title + Spanned Row Background) */}
                    <tr className="border-y border-[#12B35B]/40">
                      {/* Sticky Left Column Category Title */}
                      <td className="sticky left-0 z-10 bg-gradient-to-r from-[#12633B] to-[#135333] py-2 px-4 border-r border-[#12B35B]/40 text-xs font-black text-[#72FD00] uppercase tracking-wider shadow-md">
                        <div className="flex items-center space-x-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#72FD00] shadow-sm shadow-[#72FD00]/50 shrink-0" />
                          <span className="truncate">{category}</span>
                        </div>
                      </td>

                      {/* Spanning background across all day columns */}
                      <td
                        colSpan={daysInMonth}
                        className="bg-gradient-to-r from-[#135333] to-[#17271D] border-b border-[#12B35B]/20"
                      />
                    </tr>

                    {/* Exercises within this Category */}
                    {exList.map((ex, exIdx) => (
                      <tr
                        key={ex.id}
                        className={`border-b border-[#182D20]/40 hover:bg-[#121C16]/80 transition-colors ${
                          exIdx % 2 === 0 ? 'bg-[#080B09]' : 'bg-[#0D1410]/60'
                        }`}
                      >
                        {/* Exercise Name (Sticky Left Column) */}
                        <td className="sticky left-0 z-10 bg-[#0C120E] p-3 px-4 border-r border-[#182D20] text-xs sm:text-sm font-semibold text-gray-200">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="truncate">{ex.name}</span>
                            {ex.target && (
                              <span className="text-xs text-[#72FD00] font-mono shrink-0 px-1.5 py-0.5 bg-[#121C16] rounded border border-[#126B3F]/40">
                                {ex.target}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Day Checkbox Cells */}
                        {daysArray.map((day) => {
                          const isChecked = Boolean(monthCheckIn.checkIns[ex.id]?.[day]);
                          const isToday = isCurrentRealMonth && day === currentRealDay;

                          return (
                            <td
                              key={day}
                              onClick={() => {
                                if (isSelfView) {
                                  onToggleCheckIn(ex.id, day);
                                }
                              }}
                              className={`p-1 text-center border-r border-[#182D20]/40 transition-all ${
                                isSelfView
                                  ? 'cursor-pointer hover:bg-[#126B3F]/50'
                                  : 'cursor-default'
                              } ${isToday ? 'bg-[#126B3F]/20' : ''}`}
                              title={
                                isSelfView
                                  ? `Día ${day}: ${ex.name} (${isChecked ? 'Completado' : 'Pendiente'}) - Clic para marcar/desmarcar`
                                  : `Día ${day}: ${ex.name} (${isChecked ? 'Completado' : 'Pendiente'}) - Solo el jugador puede marcar sus ejercicios`
                              }
                            >
                              <div
                                className={`w-6 h-6 mx-auto rounded-lg flex items-center justify-center transition-all ${
                                  isChecked
                                    ? 'bg-gradient-to-br from-[#72FD00] to-[#0FA357] text-black shadow-md shadow-[#72FD00]/20 font-black scale-105'
                                    : isSelfView
                                    ? 'bg-[#0D1410] border border-[#126B3F]/80 hover:border-[#72FD00]'
                                    : 'bg-[#0D1410]/50 border border-[#126B3F]/40'
                                }`}
                              >
                                {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
