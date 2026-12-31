import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, RefreshCw, Swords, ChevronDown, Calendar, X, MapPin } from 'lucide-react';
import { useMatches } from '../hooks/useMatches';
import { MatchCard } from '../components/MatchCard';
import { ALL_VALORANT_MAPS, type MatchResultOutcome } from '../types';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { LoadingSpinner } from '../../../components/feedback/LoadingSpinner';

export const ScrimsPage: React.FC = () => {
  const {
    matches,
    isLoading,
    error,
    stats,
    selectedType,
    setSelectedType,
    selectedOutcome,
    setSelectedOutcome,
    selectedMap,
    setSelectedMap,
    selectedDate,
    setSelectedDate,
    searchQuery,
    setSearchQuery,
    refetch,
    removeMatch,
  } = useMatches();

  const [visibleCount, setVisibleCount] = useState<number>(12);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(12);
  }, [selectedType, selectedOutcome, selectedMap, selectedDate, searchQuery]);

  const displayedMatches = matches.slice(0, visibleCount);

  return (
    <div className="space-y-6 w-full pb-10">
      {/* HEADER WITH CTA BUTTON */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 bg-gradient-to-r from-[#182D20] via-[#126B3F]/80 to-[#182D20] border border-[#12B35B]/30 rounded-2xl p-4 sm:p-8 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex items-center flex-wrap gap-2">
            <Badge variant="gold" className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5">
              Panel de Competencias
            </Badge>
            <span className="text-xs sm:text-sm text-[#72FD00] font-bold">• Historial NAJLEPSZYS</span>
          </div>
          <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-wide">Resultados de Scrims & Torneos</h1>
          <p className="text-xs sm:text-sm text-gray-300">
            Registro táctico, capturas de pantalla de scoreboard y estadísticas de rendimiento.
          </p>
        </div>

        <div className="shrink-0 w-full sm:w-auto">
          <Link to="/dashboard/scrims/new" className="block w-full sm:w-auto">
            <Button variant="secondary" size="lg" className="w-full sm:w-auto font-bold shadow-lg shadow-[#12B35B]/25" leftIcon={<Plus className="w-5 h-5" />}>
              Cargar Nuevo Resultado
            </Button>
          </Link>
        </div>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
        <Card glow="purple" className="text-center p-3.5 sm:p-6 space-y-1">
          <p className="text-xs sm:text-sm text-gray-400 font-semibold">Total Encuentros</p>
          <p className="text-2xl sm:text-3xl font-black text-white mt-1">{stats.total}</p>
          <p className="text-[11px] sm:text-xs text-[#12B35B] font-bold mt-1 leading-tight">
            {stats.scrimsCount} Scrims | {stats.tournamentsCount} Torneos{stats.tryoutsCount > 0 ? ` | ${stats.tryoutsCount} Tryouts` : ''}
          </p>
        </Card>

        <Card glow="gold" className="text-center p-3.5 sm:p-6 space-y-1">
          <p className="text-xs sm:text-sm text-gray-400 font-semibold">Winrate Global</p>
          <p className="text-2xl sm:text-3xl font-black text-[#72FD00] mt-1">{stats.winrate}%</p>
          <p className="text-[11px] sm:text-xs text-emerald-400 font-bold mt-1">{stats.wins} Victorias</p>
        </Card>

        <Card glow="purple" className="text-center p-3.5 sm:p-6 space-y-1">
          <p className="text-xs sm:text-sm text-gray-400 font-semibold">Victorias</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">{stats.wins}</p>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-1">Partidas ganadas</p>
        </Card>

        <Card glow="gold" className="text-center p-3.5 sm:p-6 space-y-1">
          <p className="text-xs sm:text-sm text-gray-400 font-semibold">Derrotas</p>
          <p className="text-2xl sm:text-3xl font-black text-red-400 mt-1">{stats.losses}</p>
          <p className="text-[11px] sm:text-xs text-gray-400 mt-1">Para analizar y corregir</p>
        </Card>
      </div>

      {/* FILTER AND SEARCH BAR */}
      <div className="bg-[#0D1410] border border-[#182D20] rounded-2xl p-3.5 sm:p-4 lg:p-5 shadow-xl space-y-3">
        {/* Row 1: Type Pills + Search Box & Counter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Block 1: Filter Type Pills */}
          <div className="w-full md:w-auto flex items-center space-x-1 bg-[#080B09] border border-[#126B3F]/60 rounded-xl p-1.5 overflow-x-auto scrollbar-none shrink-0 max-w-full">
            <button
              onClick={() => setSelectedType('all')}
              className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'all' ? 'bg-[#12B35B] text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setSelectedType('scrim')}
              className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'scrim' ? 'bg-[#12B35B] text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Scrims
            </button>
            <button
              onClick={() => setSelectedType('tournament')}
              className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'tournament' ? 'bg-[#72FD00] text-[#080B09] shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Torneos
            </button>
            <button
              onClick={() => setSelectedType('tryout')}
              className={`flex-1 md:flex-none px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'tryout' ? 'bg-sky-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Tryouts
            </button>
          </div>

          {/* Search Box & Total Count */}
          <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto md:flex-1 md:max-w-md lg:max-w-lg md:justify-end min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Buscar por rival o torneo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#080B09] border border-[#126B3F]/60 rounded-xl py-2 pl-9 pr-8 text-xs sm:text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:border-[#12B35B]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <span className="text-xs text-gray-400 font-semibold whitespace-nowrap shrink-0 px-2.5 py-1.5 bg-[#080B09] border border-[#182D20] rounded-lg">
              Partidos: <strong className="text-white">{matches.length}</strong>
            </span>
          </div>
        </div>

        {/* Row 2: Secondary Filters (Outcome, Map & Date) */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap pt-2.5 border-t border-[#182D20]">
          <span className="hidden sm:inline text-[11px] font-bold uppercase tracking-wider text-gray-400 shrink-0 mr-1">
            Filtros:
          </span>

          {/* Filter Outcome */}
          <select
            value={selectedOutcome}
            onChange={(e) => setSelectedOutcome(e.target.value as MatchResultOutcome | 'all')}
            className="flex-1 sm:flex-none min-w-[145px] bg-[#080B09] border border-[#126B3F]/60 text-gray-200 text-xs rounded-xl py-2 sm:py-1.5 px-3 focus:outline-none focus:border-[#12B35B] cursor-pointer"
          >
            <option value="all">Cualquier Resultado</option>
            <option value="win">Solo Victorias</option>
            <option value="loss">Solo Derrotas</option>
            <option value="draw">Solo Empates</option>
          </select>

          {/* Filter Map (All 13 Valorant Maps) */}
          <div className="relative flex-1 sm:flex-none min-w-[145px] flex items-center">
            <MapPin className="w-3.5 h-3.5 text-[#72FD00] absolute left-2.5 pointer-events-none" />
            <select
              value={selectedMap}
              onChange={(e) => setSelectedMap(e.target.value)}
              className="w-full bg-[#080B09] border border-[#126B3F]/60 text-gray-200 text-xs rounded-xl py-2 sm:py-1.5 pl-8 pr-8 focus:outline-none focus:border-[#12B35B] cursor-pointer"
              title="Filtrar por mapa"
            >
              <option value="all">Cualquier Mapa</option>
              {ALL_VALORANT_MAPS.map((mapName) => (
                <option key={mapName} value={mapName}>
                  {mapName}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Date */}
          <div className="flex-1 sm:flex-none min-w-[150px] flex items-center space-x-2 bg-[#080B09] border border-[#126B3F]/60 rounded-xl px-2.5 py-1.5 sm:py-1 focus-within:border-[#12B35B]">
            <Calendar className="w-3.5 h-3.5 text-[#72FD00] shrink-0" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-transparent text-gray-200 text-xs focus:outline-none cursor-pointer [color-scheme:dark]"
              title="Filtrar por fecha específica"
            />
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate('')}
                className="text-gray-400 hover:text-white p-0.5 ml-1 transition-colors"
                title="Limpiar fecha"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Reset all button if active */}
          {(selectedType !== 'all' || selectedOutcome !== 'all' || selectedMap !== 'all' || selectedDate || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setSelectedType('all');
                setSelectedOutcome('all');
                setSelectedMap('all');
                setSelectedDate('');
                setSearchQuery('');
              }}
              className="text-xs font-bold text-[#72FD00] hover:underline px-2 py-1 transition-colors flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* MATCHES GRID DISPLAY */}
      {isLoading ? (
        <LoadingSpinner label="Cargando historial de resultados..." />
      ) : error ? (
        <div className="p-8 bg-red-950/40 border border-red-500/40 rounded-2xl text-center space-y-3">
          <p className="text-sm sm:text-base text-red-300 font-semibold">{error}</p>
          <Button variant="outline" size="sm" onClick={refetch} leftIcon={<RefreshCw className="w-4 h-4" />}>
            Reintentar
          </Button>
        </div>
      ) : matches.length === 0 ? (
        <div className="p-12 text-center bg-[#0D1410]/50 border border-[#182D20] rounded-2xl space-y-3">
          <Swords className="w-12 h-12 text-gray-500 mx-auto" />
          <h3 className="text-base sm:text-lg font-bold text-white">No se encontraron resultados</h3>
          <p className="text-xs sm:text-sm text-gray-400 max-w-sm mx-auto">
            {searchQuery || selectedType !== 'all' || selectedOutcome !== 'all' || selectedMap !== 'all' || selectedDate
              ? 'Prueba ajustando los filtros de búsqueda.'
              : 'Aún no hay encuentros cargados. Haz clic en "Cargar Nuevo Resultado" para comenzar.'}
          </p>
          <Link to="/dashboard/scrims/new">
            <Button variant="secondary" size="md" className="mt-2" leftIcon={<Plus className="w-4 h-4" />}>
              Cargar Primer Resultado
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 desktop:grid-cols-3 gap-6">
            {displayedMatches.map((m) => (
              <MatchCard key={m.id} match={m} onDelete={removeMatch} />
            ))}
          </div>

          {/* Load More Button (12 more matches per click) */}
          {visibleCount < matches.length && (
            <div className="flex justify-center pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setVisibleCount((prev) => prev + 12)}
                className="font-bold shadow-lg shadow-[#12B35B]/25 px-8 flex items-center space-x-2"
                leftIcon={<ChevronDown className="w-4 h-4" />}
              >
                <span>Ver más encuentros ({matches.length - visibleCount} restantes)</span>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
