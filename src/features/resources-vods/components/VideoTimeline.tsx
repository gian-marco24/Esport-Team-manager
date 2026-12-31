import React, { useEffect, useRef, useState } from 'react';
import { Clock, Play, Pause, Bookmark, MessageSquare } from 'lucide-react';
import { type VodAnnotation, formatVideoTimestamp, getUserColor } from '../types';
import { Button } from '../../../components/ui/Button';

interface VideoTimelineProps {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  annotations: VodAnnotation[];
  onSeek: (seconds: number) => void;
  onTogglePlay: () => void;
  onSelectAnnotation?: (annotation: VodAnnotation) => void;
  onAddMarkerClick: (type: 'annotation' | 'marker') => void;
}

const NICE_MINUTE_STEPS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60];

export const VideoTimeline: React.FC<VideoTimelineProps> = ({
  currentTime,
  duration,
  isPlaying,
  annotations,
  onSeek,
  onTogglePlay,
  onSelectAnnotation,
  onAddMarkerClick,
}) => {
  const trackContainerRef = useRef<HTMLDivElement>(null);
  const [trackWidth, setTrackWidth] = useState<number>(600);

  useEffect(() => {
    const el = trackContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setTrackWidth(el.clientWidth);
      }
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  // Dynamically compute minute ticks based on available width so labels NEVER overlap
  const minuteTicks: number[] = [];
  const totalMinutes = Math.max(1, Math.ceil(duration / 60));
  const minLabelWidthPx = duration >= 3600 ? 72 : 56;
  const maxLabels = Math.max(3, Math.floor(trackWidth / minLabelWidthPx));
  const rawStep = Math.ceil(totalMinutes / maxLabels);
  const step = NICE_MINUTE_STEPS.find((s) => s >= rawStep) || Math.ceil(rawStep / 15) * 15;

  for (let m = 0; m <= totalMinutes; m += step) {
    minuteTicks.push(m * 60);
  }

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetSeconds = ratio * duration;
    onSeek(targetSeconds);
  };

  return (
    <div className="space-y-3 bg-[#0D1410] border border-[#182D20] rounded-xl p-3.5 sm:p-4 shadow-lg">
      {/* Playback Controls & Timestamp Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          <button
            onClick={onTogglePlay}
            className="p-2.5 sm:p-2 rounded-lg bg-[#126B3F] hover:bg-[#12B35B] text-white transition-colors shadow shrink-0"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
          </button>

          <div className="flex items-center space-x-1.5 text-gray-300 font-mono font-bold text-xs sm:text-sm">
            <Clock className="w-4 h-4 text-[#72FD00] shrink-0" />
            <span className="text-[#72FD00]">{formatVideoTimestamp(currentTime)}</span>
            <span className="text-gray-500">/</span>
            <span className="text-gray-400">{formatVideoTimestamp(duration)}</span>
          </div>
        </div>

        {/* Action Buttons: Add Marker (Dot) vs Add Annotation (Discussion Thread) */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
          <Button
            size="sm"
            variant="outline"
            className="w-full sm:w-auto justify-center"
            onClick={() => onAddMarkerClick('marker')}
            leftIcon={<Bookmark className="w-3.5 h-3.5 text-[#72FD00] shrink-0" />}
          >
            <span className="truncate">Marcador Rápido</span>
          </Button>

          <Button
            size="sm"
            variant="secondary"
            className="w-full sm:w-auto justify-center"
            onClick={() => onAddMarkerClick('annotation')}
            leftIcon={<MessageSquare className="w-3.5 h-3.5 shrink-0" />}
          >
            <span className="truncate">Anotación Táctica</span>
          </Button>
        </div>
      </div>

      {/* Synchronized Interactive Timeline Track */}
      <div ref={trackContainerRef} className="space-y-1.5">
        <div
          onClick={handleTimelineClick}
          className="relative h-8 sm:h-7 bg-[#080B09] border border-[#126B3F]/60 rounded-lg cursor-pointer overflow-hidden group select-none"
        >
          {/* Progress Bar Fill */}
          <div
            className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#126B3F] to-[#12B35B] opacity-80"
            style={{ width: `${progressPercent}%` }}
          />

          {/* Current Time Indicator Line */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-[#72FD00] z-10 shadow-lg shadow-[#72FD00]/50"
            style={{ left: `${progressPercent}%` }}
          />

          {/* Timeline Pins: Markers (Solid Dots) & Annotations (Vertical Lines) */}
          {annotations.map((ann) => {
            const pinPercent = duration > 0 ? (ann.timestampSeconds / duration) * 100 : 0;
            const isMarker = ann.type === 'marker';
            const userColor = ann.color || getUserColor(ann.authorId, ann.authorName);

            return (
              <div
                key={ann.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSeek(ann.timestampSeconds);
                  if (!isMarker && onSelectAnnotation) {
                    onSelectAnnotation(ann);
                  }
                }}
                style={{ left: `${pinPercent}%` }}
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-20 group/pin cursor-pointer"
              >
                {/* Visual Representation */}
                {isMarker ? (
                  /* Marcador: Solid filled dot (no black ring, transparent background) */
                  <div
                    className="w-3 h-3 rounded-full shadow-lg group-hover/pin:scale-150 transition-transform"
                    style={{ backgroundColor: userColor }}
                  />
                ) : (
                  /* Anotación: Small vertical line */
                  <div
                    className="w-1 h-5 rounded-full shadow-lg group-hover/pin:scale-125 transition-transform"
                    style={{ backgroundColor: userColor }}
                  />
                )}

                {/* Floating Tooltip Card on Hover */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/pin:block bg-[#080B09] border border-[#12B35B]/60 text-white text-[11px] p-2 rounded-xl font-semibold whitespace-nowrap shadow-2xl z-30 pointer-events-none min-w-[140px] space-y-1">
                  <div className="flex items-center justify-between gap-2 border-b border-[#182D20] pb-1">
                    <span className="font-bold text-xs" style={{ color: userColor }}>
                      {ann.authorName}
                    </span>
                    <span className="text-[#72FD00] font-mono text-[10px]">{ann.timestampFormatted}</span>
                  </div>
                  <p className="text-gray-200 text-[10px] max-w-[200px] truncate">{ann.title}</p>
                  <div className="text-[9px] text-gray-400 font-normal">
                    {isMarker ? '📍 Marcador Rápido' : '💬 Anotación (Clic para abrir discusión)'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Minute Ticks Scale Labels */}
        <div className="relative h-5 text-[10px] text-gray-500 font-mono select-none overflow-hidden">
          {minuteTicks.map((tickSecs, index) => {
            if (duration > 0 && tickSecs > duration) return null;
            const posPercent = duration > 0 ? (tickSecs / duration) * 100 : 0;
            const isFirst = index === 0 || posPercent <= 4;
            const isNearEnd = posPercent >= 92;
            const alignClass = isFirst
              ? 'translate-x-0 items-start'
              : isNearEnd
              ? '-translate-x-full items-end'
              : '-translate-x-1/2 items-center';

            return (
              <div
                key={tickSecs}
                style={{ left: `${posPercent}%` }}
                className={`absolute top-0 flex flex-col whitespace-nowrap ${alignClass}`}
              >
                <div className="w-px h-1.5 bg-[#182D20]" />
                <span>{formatVideoTimestamp(tickSecs)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
