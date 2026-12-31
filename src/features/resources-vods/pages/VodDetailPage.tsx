import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MapPin, Film, ChevronDown } from 'lucide-react';
import { useVodPlayer } from '../hooks/useVodPlayer';
import type { VodAnnotation } from '../types';
import { VideoTimeline } from '../components/VideoTimeline';
import { AnnotationList } from '../components/AnnotationList';
import { AnnotationThreadChat } from '../components/AnnotationThreadChat';
import { UniversalVideoPlayer } from '../components/UniversalVideoPlayer';
import { AddAnnotationModal } from '../components/AddAnnotationModal';
import { TacticalBoardSection } from '../components/tactical-board/TacticalBoardSection';
import { Badge } from '../../../components/ui/Badge';
import { LoadingSpinner } from '../../../components/feedback/LoadingSpinner';

export const VodDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    vod,
    activeSubVod,
    activeSubVodId,
    switchSubVod,
    annotations,
    isLoading,
    error,
    playerRef,
    currentTime,
    setCurrentTime,
    duration,
    setDuration,
    isPlaying,
    setIsPlaying,
    seekToTimestamp,
    createAnnotationMarker,
    incrementAnnotationReplies,
  } = useVodPlayer(id);

  const [activeAnnotation, setActiveAnnotation] = useState<VodAnnotation | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'annotation' | 'marker'>('marker');
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  if (isLoading) {
    return <LoadingSpinner label="Cargando reproductor VOD y anotaciones..." />;
  }

  if (error || !vod) {
    return (
      <div className="p-8 text-center space-y-4">
        <p className="text-sm text-red-400 font-semibold">{error || 'VOD no encontrada.'}</p>
        <Link to="/dashboard/vods">
          <button className="px-4 py-2 bg-[#126B3F] text-white text-xs font-bold rounded-lg">
            Volver a la Biblioteca de VODs
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-[2400px] mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#182D20] pb-3">
        <div className="flex items-center space-x-3 min-w-0">
          <Link
            to="/dashboard/vods"
            className="p-2 rounded-lg bg-[#0D1410] border border-[#182D20] text-gray-400 hover:text-[#72FD00] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-extrabold text-white line-clamp-2 sm:truncate">{vod.title}</h1>
            <div className="flex items-center space-x-2 text-xs text-gray-400 mt-0.5 flex-wrap gap-1">
              <span className="uppercase text-[10px] font-bold text-[#72FD00] px-1.5 py-0.5 bg-[#126B3F]/40 rounded border border-[#72FD00]/30">
                {activeSubVod?.provider || vod.provider}
              </span>
              {vod.matchType && (
                <Badge
                  variant={
                    vod.matchType === 'tournament'
                      ? 'gold'
                      : vod.matchType === 'tryout'
                      ? 'blue'
                      : vod.matchType === 'analysis'
                      ? 'success'
                      : 'purple'
                  }
                  className="text-[10px] px-1.5 py-0"
                >
                  {vod.matchType === 'tournament'
                    ? (vod.tournamentName || 'Torneo')
                    : vod.matchType === 'tryout'
                    ? 'Tryouts'
                    : vod.matchType === 'analysis'
                    ? 'Análisis'
                    : 'Scrim'}
                </Badge>
              )}
              {vod.opponentName && <span className="font-semibold text-gray-200">vs {vod.opponentName}</span>}
              {(activeSubVod?.mapName || vod.mapName) && (
                <span className="flex items-center gap-1 text-[#72FD00] font-semibold">
                  <MapPin className="w-3 h-3 text-[#72FD00]" /> {activeSubVod?.mapName || vod.mapName}
                </span>
              )}
              {vod.outcome && (
                <Badge
                  variant={vod.outcome === 'win' ? 'success' : vod.outcome === 'loss' ? 'danger' : 'gold'}
                  className="text-[10px] px-2 py-0"
                >
                  {vod.outcome === 'win' ? 'Victoria' : vod.outcome === 'loss' ? 'Derrota' : 'Empate'}
                  {vod.mapScore ? ` (${vod.mapScore})` : vod.overallScore ? ` (${vod.overallScore})` : ''}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <Badge variant="purple" className="self-start sm:self-auto shrink-0">
          Estudio Táctico Sincronizado
        </Badge>
      </div>

      {/* Main Grid: Left 8 cols (exact original width for player + timeline), Right 4 cols (remaining width, stretched to match height) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Video Player & Timeline Container (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
          {/* VOD Selector (when multiple VODs or POVs belong to this match) */}
          {vod.vods && vod.vods.length > 1 && (
            <div className="bg-[#0D1410] border border-[#126B3F]/60 rounded-xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="p-2 rounded-lg bg-[#182D20] border border-[#12B35B]/40 text-[#72FD00] shrink-0">
                  <Film className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <label className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                    Seleccionar VOD del Partido ({vod.vods.length} disponibles)
                  </label>
                  <div className="relative mt-1">
                    <select
                      value={activeSubVodId || ''}
                      onChange={(e) => {
                        setActiveAnnotation(null);
                        switchSubVod(e.target.value);
                      }}
                      className="w-full sm:w-auto sm:min-w-[260px] bg-[#080B09] border border-[#12B35B]/60 text-white font-bold text-xs sm:text-sm rounded-xl py-2 px-3.5 pr-8 focus:outline-none focus:border-[#72FD00] cursor-pointer appearance-none shadow-md transition-colors"
                    >
                      {vod.vods.map((sub, idx) => (
                        <option key={sub.id} value={sub.id} className="bg-[#0D1410] text-white">
                          {sub.title || (sub.isFullMatch ? 'Partido Completo' : sub.mapName ? `Mapa: ${sub.mapName}` : `VOD ${idx + 1}`)}
                          {sub.mapName && !sub.title?.toLowerCase().includes(sub.mapName.toLowerCase()) ? ` (${sub.mapName})` : ''}
                          {` • [${sub.provider.toUpperCase()}]`}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Current VOD details badges */}
              <div className="flex items-center gap-2 flex-wrap">
                {activeSubVod?.isFullMatch && (
                  <Badge variant="gold" className="text-xs px-2.5 py-1 font-bold">
                    Partido Completo
                  </Badge>
                )}
                {activeSubVod?.mapName && (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#182D20] text-[#72FD00] border border-[#12B35B]/30 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#72FD00]" /> {activeSubVod.mapName}
                  </span>
                )}
                <span className="text-xs font-bold px-2.5 py-1 rounded border uppercase tracking-wider bg-red-950/80 text-red-400 border-red-500/40">
                  {activeSubVod?.provider || vod.provider}
                </span>
                <span className="text-xs font-semibold text-gray-300 bg-[#080B09] px-2.5 py-1 rounded-lg border border-[#182D20]">
                  {annotations.length} {annotations.length === 1 ? 'Anotación' : 'Anotaciones'}
                </span>
              </div>
            </div>
          )}

          {/* Universal Video Player Box */}
          <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden border border-[#12B35B]/40 shadow-2xl">
            <UniversalVideoPlayer
              key={activeSubVod?.url || vod.videoUrl}
              playerRef={playerRef}
              url={activeSubVod?.url || vod.videoUrl}
              isPlaying={isPlaying}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onDuration={(d) => setDuration(d)}
              onProgress={(t) => setCurrentTime(t)}
            />
          </div>

          {/* Synchronized Interactive Timeline Bar */}
          <VideoTimeline
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            annotations={annotations}
            onSeek={seekToTimestamp}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onSelectAnnotation={(ann) => {
              setActiveAnnotation(ann);
              seekToTimestamp(ann.timestampSeconds);
            }}
            onAddMarkerClick={(type) => {
              setModalType(type);
              setIsAddModalOpen(true);
            }}
          />
        </div>

        {/* Right Side Panel Container (4 cols): occupies remaining width, matching left height exactly without ever expanding */}
        <div className="lg:col-span-4 relative h-[460px] sm:h-[520px] lg:h-auto min-h-0">
          <div className="h-full lg:h-auto lg:absolute lg:inset-0 flex flex-col min-h-0">
            {activeAnnotation ? (
              <AnnotationThreadChat
                annotation={activeAnnotation}
                onBack={() => setActiveAnnotation(null)}
                onCommentSent={incrementAnnotationReplies}
              />
            ) : (
              <AnnotationList
                annotations={annotations}
                activeAnnotationId={activeAnnotation ? (activeAnnotation as VodAnnotation).id : undefined}
                onSelectAnnotation={(ann) => {
                  setActiveAnnotation(ann);
                  seekToTimestamp(ann.timestampSeconds);
                }}
                onAddMarkerClick={() => {
                  setModalType('annotation');
                  setIsAddModalOpen(true);
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Pizarra Táctica de Análisis (solo disponible en PC / Laptop >= 1024px) */}
      {isDesktop && (
        <div className="hidden lg:block">
          <TacticalBoardSection vodId={activeSubVodId || vod.id} initialMapName={activeSubVod?.mapName || vod.mapName} />
        </div>
      )}

      {/* Custom Modal for Adding Annotation Marker */}
      <AddAnnotationModal
        isOpen={isAddModalOpen}
        timestampSeconds={currentTime}
        initialType={modalType}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={async (title, type, customTimestamp) => {
          const targetTime = customTimestamp !== undefined ? customTimestamp : currentTime;
          const created = await createAnnotationMarker(targetTime, title, type);
          if (created && type === 'annotation') {
            setActiveAnnotation(created);
          }
        }}
      />
    </div>
  );
};
