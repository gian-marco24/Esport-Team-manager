import React, { useState, useMemo } from 'react';
import { Video, Plus, Search, Sparkles, Calendar, X, ChevronDown, MapPin } from 'lucide-react';
import { ALL_VALORANT_MAPS, type MatchResultOutcome } from '../../scrims-tournaments/types';
import type { VodType } from '../types';
import { useVods } from '../hooks/useVods';
import { VodCard } from '../components/VodCard';
import { AddVodModal } from '../components/AddVodModal';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import { LoadingSpinner } from '../../../components/feedback/LoadingSpinner';

export const VodsPage: React.FC = () => {
  const { vods, isLoading, isLoadingMore, hasMore, loadMore, error, addVod, removeVod } = useVods(9);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<VodType | 'all'>('all');
  const [selectedOutcome, setSelectedOutcome] = useState<MatchResultOutcome | 'all'>('all');
  const [selectedMap, setSelectedMap] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>('');

  const filteredVods = useMemo(() => {
    const list = vods.filter((v) => {
      if (selectedType !== 'all' && v.matchType !== selectedType) return false;
      if (selectedOutcome !== 'all' && v.outcome !== selectedOutcome) return false;
      if (selectedMap !== 'all') {
        const targetMap = selectedMap.toLowerCase();
        const matchesMainMap = v.mapName?.trim().toLowerCase() === targetMap;
        const matchesSubMap = v.vods?.some((sub) => sub.mapName?.trim().toLowerCase() === targetMap);
        if (!matchesMainMap && !matchesSubMap) return false;
      }
      if (selectedDate) {
        const vDate = v.matchDate || (v.createdAt ? v.createdAt.slice(0, 10) : '');
        if (vDate !== selectedDate) return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        v.title.toLowerCase().includes(q) ||
        v.opponentName?.toLowerCase().includes(q) ||
        v.mapName?.toLowerCase().includes(q) ||
        v.tournamentName?.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const timeA = new Date(a.createdAt || a.matchDate || 0).getTime();
      const timeB = new Date(b.createdAt || b.matchDate || 0).getTime();
      return timeB - timeA;
    });
  }, [vods, selectedType, selectedOutcome, selectedMap, selectedDate, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 bg-gradient-to-r from-[#182D20] via-[#126B3F]/80 to-[#182D20] border border-[#12B35B]/30 rounded-2xl p-4 sm:p-8 shadow-xl">
        <div className="space-y-1.5">
          <div className="flex items-center flex-wrap gap-2">
            <Badge variant="gold" className="text-xs">
              Estudio & Análisis
            </Badge>
            <span className="text-xs sm:text-sm text-[#72FD00] font-bold">• Biblioteca de VODs</span>
          </div>
          <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-wide">VODs & Revisiones Tácticas</h1>
          <p className="text-xs sm:text-sm text-gray-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#72FD00] shrink-0" /> Reprodúcelos con marcadores por minuto y discusiones en tiempo real.
          </p>
        </div>

        <div className="shrink-0 w-full sm:w-auto">
          <Button variant="secondary" className="w-full sm:w-auto" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4.5 h-4.5" />}>
            Agregar VOD
          </Button>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#0D1410] border border-[#182D20] rounded-2xl p-3.5 sm:p-4 lg:p-5 shadow-xl space-y-3">
        {/* Row 1: Type Pills + Search Box & Counter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Block 1: Filter Type Pills */}
          <div className="w-full md:w-auto flex items-center space-x-1 bg-[#080B09] border border-[#126B3F]/60 rounded-xl p-1.5 overflow-x-auto scrollbar-none shrink-0 max-w-full">
            <button
              type="button"
              onClick={() => setSelectedType('all')}
              className={`flex-1 md:flex-none text-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'all' ? 'bg-[#12B35B] text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('analysis')}
              className={`flex-1 md:flex-none text-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'analysis' ? 'bg-emerald-600 text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Análisis
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('scrim')}
              className={`flex-1 md:flex-none text-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'scrim' ? 'bg-[#12B35B] text-white shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Scrims
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('tournament')}
              className={`flex-1 md:flex-none text-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
                selectedType === 'tournament' ? 'bg-[#72FD00] text-[#080B09] shadow-md' : 'text-gray-400 hover:text-white'
              }`}
            >
              Torneos
            </button>
            <button
              type="button"
              onClick={() => setSelectedType('tryout')}
              className={`flex-1 md:flex-none text-center px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors shrink-0 ${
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
                placeholder="Buscar por título, rival o mapa..."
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
              VODs: <strong className="text-white">{filteredVods.length}{hasMore ? '+' : ''}</strong>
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

      {/* Grid of VOD Cards */}
      {isLoading ? (
        <LoadingSpinner label="Cargando biblioteca de VODs..." />
      ) : error ? (
        <p className="text-sm text-red-400 font-medium text-center">{error}</p>
      ) : filteredVods.length === 0 ? (
        <div className="p-12 text-center bg-[#0D1410]/50 border border-[#182D20] rounded-2xl space-y-4">
          <Video className="w-14 h-14 text-gray-500 mx-auto" />
          <h3 className="text-lg font-bold text-white">No hay VODs disponibles</h3>
          <p className="text-sm text-gray-400 max-w-sm mx-auto">
            {searchQuery || selectedType !== 'all' || selectedOutcome !== 'all' || selectedMap !== 'all' || selectedDate
              ? 'Prueba ajustando o limpiando los filtros de búsqueda.'
              : 'Haz clic en "Agregar VOD" para incorporar un video de YouTube, Twitch o Google Drive.'}
          </p>
          <Button variant="secondary" size="md" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            Agregar Primera VOD
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 desktop:grid-cols-3 gap-6">
            {filteredVods.map((v) => (
              <VodCard key={v.id} vod={v} onDelete={removeVod} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2 pb-6">
              <Button
                variant="secondary"
                size="md"
                onClick={loadMore}
                isLoading={isLoadingMore}
                leftIcon={<ChevronDown className="w-4 h-4" />}
                className="px-6 py-2.5 shadow-lg shadow-[#12B35B]/20"
              >
                Ver más VODs (+9)
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      <AddVodModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={async (data) => {
          await addVod(data);
        }}
      />
    </div>
  );
};
