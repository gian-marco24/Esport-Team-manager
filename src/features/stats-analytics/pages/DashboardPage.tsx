import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Swords,
  Target,
  Flame,
  Award,
  Calendar,
  TrendingUp,
  Plus,
  Sparkles,
  Gamepad2,
  Crosshair,
  ChevronRight,
  FileText,
} from 'lucide-react';
import { useUserStats } from '../hooks/useUserStats';
import { useTeamStats } from '../hooks/useTeamStats';
import { teamService } from '../../teams/services/teamService';
import { matchService } from '../../scrims-tournaments/services/matchService';
import { valorantApiService, type ValorantAgent } from '../../../services/valorantApiService';
import { statsCalculationService } from '../services/statsCalculationService';
import { NAJLEPSZYS_TEAM } from '../../teams/config/currentTeam.config';
import type { TeamMember, Roster } from '../../teams/types';
import type { Match } from '../../scrims-tournaments/types';
import { Card, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

export const DashboardPage: React.FC = () => {
  const { user } = useUserStats();
  const { teamOverview, recentMatches } = useTeamStats();

  const [members, setMembers] = useState<TeamMember[]>([]);
  const [rosters, setRosters] = useState<Roster[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [agents, setAgents] = useState<ValorantAgent[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [memberList, rosterList, matchList, agentList] = await Promise.all([
          teamService.getMembers(NAJLEPSZYS_TEAM.id),
          teamService.getRosters(NAJLEPSZYS_TEAM.id),
          matchService.getMatches(),
          valorantApiService.getAgents(),
        ]);
        setMembers(memberList);
        setRosters(rosterList);
        setMatches(matchList);
        setAgents(agentList);
      } catch (err) {
        console.error('Error loading dashboard extra metrics:', err);
      }
    };
    loadData();
  }, []);

  // Top 5 players by average KDA
  const topKdaPlayers = useMemo(() => {
    if (members.length === 0) return [];
    const calculated = statsCalculationService.calculatePlayerStats(matches, members, agents);
    return calculated
      .sort((a, b) => b.kdaRatio - a.kdaRatio || b.matchesPlayed - a.matchesPlayed)
      .slice(0, 5);
  }, [members, matches, agents]);

  return (
    <div className="space-y-6 animate-fadeIn pb-8">
      {/* HEADER BANNER */}
      <div className="bg-gradient-to-r from-[#182D20] via-[#126B3F]/80 to-[#182D20] border border-[#12B35B]/30 rounded-2xl p-4 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-4 bottom-0 opacity-10 pointer-events-none">
          <Trophy className="w-48 h-48 sm:w-64 sm:h-64 text-[#72FD00]" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center flex-wrap gap-2">
              <Badge variant="gold" className="text-xs">
                {user?.role || 'Jugador'}
              </Badge>
              <span className="text-xs sm:text-sm text-[#72FD00] font-bold">• {NAJLEPSZYS_TEAM.name}</span>
            </div>
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-wide">
              Bienvenido, {user?.displayName || 'Integrante'}
            </h1>
            <p className="text-xs sm:text-sm text-gray-300">
              Posición: <strong className="text-white">{user?.position || 'Miembro Oficial'}</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-3 sm:space-x-3.5 w-full md:w-auto shrink-0">
            <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-[#080B09]/80 border border-[#12B35B]/40 rounded-xl text-center">
              <p className="text-[11px] sm:text-xs text-gray-400 font-semibold uppercase">Winrate Equipo</p>
              <p className="text-xl sm:text-2xl font-black text-[#72FD00]">{teamOverview.winRate}%</p>
            </div>
            <div className="px-3.5 sm:px-5 py-2.5 sm:py-3 bg-[#080B09]/80 border border-[#12B35B]/40 rounded-xl text-center">
              <p className="text-[11px] sm:text-xs text-gray-400 font-semibold uppercase">Mapas Registrados</p>
              <p className="text-xl sm:text-2xl font-black text-[#12B35B]">{teamOverview.totalMatches}</p>
            </div>
          </div>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <Card glow="purple" className="flex items-center space-x-3 sm:space-x-4 p-3.5 sm:p-6">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#126B3F]/60 border border-[#12B35B]/40 flex items-center justify-center text-[#12B35B] shrink-0">
            <Swords className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-gray-400 font-medium truncate">Mapas Jugados</p>
            <p className="text-xl sm:text-3xl font-black text-white">{teamOverview.totalMatches}</p>
            <p className="text-[11px] sm:text-xs text-emerald-400 font-semibold flex items-center gap-1 mt-0.5 truncate">
              <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" /> Disputados
            </p>
          </div>
        </Card>

        <Card glow="gold" className="flex items-center space-x-3 sm:space-x-4 p-3.5 sm:p-6">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#0E8F4E]/30 border border-[#72FD00]/40 flex items-center justify-center text-[#72FD00] shrink-0">
            <Trophy className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-gray-400 font-medium truncate">Victorias</p>
            <p className="text-xl sm:text-3xl font-black text-white">{teamOverview.wins}</p>
            <p className="text-[11px] sm:text-xs text-[#72FD00] font-semibold mt-0.5 truncate">Mapas ganados</p>
          </div>
        </Card>

        <Card glow="purple" className="flex items-center space-x-3 sm:space-x-4 p-3.5 sm:p-6">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#126B3F]/60 border border-[#12B35B]/40 flex items-center justify-center text-[#12B35B] shrink-0">
            <Target className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-gray-400 font-medium truncate">Derrotas</p>
            <p className="text-xl sm:text-3xl font-black text-white">{teamOverview.losses}</p>
            <p className="text-[11px] sm:text-xs text-lime-300 font-semibold mt-0.5 truncate">Mapas perdidos</p>
          </div>
        </Card>

        <Card glow="gold" className="flex items-center space-x-3 sm:space-x-4 p-3.5 sm:p-6">
          <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-xl bg-[#0E8F4E]/30 border border-[#72FD00]/40 flex items-center justify-center text-[#72FD00] shrink-0">
            <Flame className="w-5 h-5 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] sm:text-sm text-gray-400 font-medium truncate">Winrate Global</p>
            <p className="text-xl sm:text-3xl font-black text-white">{teamOverview.winRate}%</p>
            <p className="text-[11px] sm:text-xs text-emerald-400 font-semibold mt-0.5 truncate">Efectividad</p>
          </div>
        </Card>
      </div>

      {/* TOP 5 KDA PLAYERS ROW (5 CARDS SIDE BY SIDE / STACKED ON MOBILE) */}
      <Card glow="purple" className="space-y-4 p-5 sm:p-6">
        <CardHeader className="p-0 border-b border-[#182D20] pb-3.5 flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white text-base sm:text-lg">
            <Crosshair className="w-5 h-5 text-[#12B35B]" />
            <span>Top Rendimiento KDA del Equipo</span>
          </CardTitle>
          <Link
            to="/dashboard/stats"
            className="text-xs sm:text-sm text-[#72FD00] hover:underline font-semibold flex items-center gap-1"
          >
            <span>Ver tabla completa</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </CardHeader>

        {topKdaPlayers.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4 pt-1">
            {topKdaPlayers.map((p, idx) => {
              const memberObj = members.find((m) => m.id === p.playerId);
              const firstAssignment = memberObj?.rosterAssignments?.[0];
              const assignedRoster = rosters.find((r) => r.id === firstAssignment?.rosterId);
              const rosterName = assignedRoster?.name || 'Roster Principal';
              const position = firstAssignment?.subrole || memberObj?.teamRole || 'Player';

              return (
                <div
                  key={p.playerId || idx}
                  className="p-4 bg-[#0D1410] hover:bg-[#121C16] border border-[#126B3F]/40 hover:border-[#12B35B] rounded-xl flex flex-col justify-between space-y-3.5 transition-all group shadow-sm"
                >
                  {/* Top: Rank Badge & Avatar */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#182D20] border border-[#12B35B]/50 flex items-center justify-center font-black text-sm text-[#72FD00] overflow-hidden shrink-0">
                        {p.avatarUrl ? (
                          <img src={p.avatarUrl} alt={p.displayName} className="w-full h-full object-cover" />
                        ) : (
                          p.displayName.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-white text-sm truncate group-hover:text-[#72FD00] transition-colors">
                          {p.displayName}
                        </p>
                        <p className="text-xs text-gray-400 truncate">
                          {p.gameTag || memberObj?.gameTag || 'CG'}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`text-xs font-black px-2 py-0.5 rounded-md ${
                        idx === 0
                          ? 'bg-amber-950 text-[#72FD00] border border-amber-500/40'
                          : idx === 1
                          ? 'bg-gray-800 text-gray-200 border border-gray-600'
                          : idx === 2
                          ? 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                          : 'bg-[#182D20] text-gray-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                  </div>

                  {/* Middle: KDA Big Metric */}
                  <div className="p-3 bg-[#080B09]/80 rounded-xl border border-[#182D20] text-center space-y-0.5">
                    <p className="text-xs text-gray-400 uppercase font-semibold">Promedio KDA</p>
                    <p className="text-xl sm:text-2xl font-black text-[#72FD00]">{p.kdaRatio.toFixed(2)}</p>
                    <p className="text-xs text-gray-300 font-mono font-medium">{p.formattedKda}</p>
                  </div>

                  {/* Bottom: Roster, Role & Main Agent */}
                  <div className="space-y-2 text-xs pt-1.5 border-t border-[#182D20]">
                    <div className="flex items-center justify-between text-gray-300">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Gamepad2 className="w-3.5 h-3.5 text-[#12B35B]" /> Roster:
                      </span>
                      <span className="font-bold text-white truncate max-w-[100px]">{rosterName}</span>
                    </div>

                    <div className="flex items-center justify-between text-gray-300">
                      <span className="text-xs text-gray-400">Rol:</span>
                      <span className="font-semibold text-lime-300 truncate max-w-[100px]">{position}</span>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-xs text-gray-400">Agente Top:</span>
                      <div className="flex items-center space-x-1.5 min-w-0">
                        {p.mostPlayedAgentIcon && (
                          <img
                            src={p.mostPlayedAgentIcon}
                            alt={p.mostPlayedAgent || 'Agente'}
                            className="w-4.5 h-4.5 rounded-full bg-[#182D20] object-contain shrink-0 border border-[#12B35B]/40"
                          />
                        )}
                        <span className="font-bold text-[#72FD00] text-xs truncate max-w-[80px]">
                          {p.mostPlayedAgent || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center bg-[#080B09]/40 border border-dashed border-[#126B3F]/40 rounded-xl space-y-2">
            <Crosshair className="w-8 h-8 text-gray-500 mx-auto" />
            <p className="text-sm text-gray-300 font-semibold">Sin estadísticas de jugadores cargadas aún</p>
            <p className="text-xs text-gray-500 max-w-sm mx-auto">
              A medida que registres partidos y escanees capturas con OCR, aquí figurarán los 5 mejores promedios KDA del equipo.
            </p>
          </div>
        )}
      </Card>

      {/* NEXT MATCH ROW & QUICK ACTIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Next Match Card */}
        <Card glow="gold" className="lg:col-span-2 space-y-4 flex flex-col justify-between p-5 sm:p-6">
          <div>
            <CardHeader className="flex items-center justify-between pb-3">
              <CardTitle className="flex items-center gap-2 text-[#72FD00] text-base sm:text-lg">
                <Calendar className="w-5 h-5" />
                <span>Próximo Enfrentamiento</span>
              </CardTitle>
              <Badge variant="gold">Oficial</Badge>
            </CardHeader>

            {teamOverview.nextMatch ? (
              <div className="space-y-3 text-center py-5 px-3 bg-[#080B09]/60 rounded-xl border border-[#0E8F4E]/30">
                <p className="text-xs sm:text-sm text-gray-400 font-semibold uppercase">{teamOverview.nextMatch.tournament}</p>
                <div className="flex items-center justify-center flex-wrap gap-2.5 sm:gap-4">
                  <span className="font-extrabold text-white text-base sm:text-xl">{NAJLEPSZYS_TEAM.name}</span>
                  <span className="text-xs sm:text-sm text-[#72FD00] font-bold px-2.5 py-1 bg-[#182D20] rounded-lg">VS</span>
                  <span className="font-extrabold text-white text-base sm:text-xl">{teamOverview.nextMatch.opponent}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#72FD00] font-medium">{teamOverview.nextMatch.date}</p>
              </div>
            ) : (
              <div className="text-center py-8 bg-[#080B09]/40 rounded-xl border border-dashed border-[#0E8F4E]/30 space-y-1.5">
                <p className="text-sm text-gray-400 font-medium">Sin partidos próximos agendados</p>
                <p className="text-xs text-gray-500">Consulta el calendario del equipo.</p>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <Link to="/dashboard/schedule">
              <Button variant="outline" size="sm" leftIcon={<Calendar className="w-4 h-4 text-[#72FD00]" />}>
                Ver Calendario Completo
              </Button>
            </Link>
          </div>
        </Card>

        {/* Action Center Card */}
        <Card glow="purple" className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <CardTitle className="flex items-center gap-2 text-white text-base">
              <Sparkles className="w-4.5 h-4.5 text-[#12B35B]" />
              <span>Accesos Rápidos</span>
            </CardTitle>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Carga nuevos resultados con escaneo OCR o revisa el rendimiento global de los integrantes.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              to="/dashboard/scrims/new"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#12B35B] to-[#0E8F4E] hover:from-[#65E800] hover:to-[#0FA357] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#12B35B]/20 border border-[#12B35B]/40 transition-all active:scale-[0.98] group"
            >
              <Plus className="w-4 h-4 text-[#72FD00] group-hover:rotate-90 transition-transform duration-200 shrink-0" />
              <span>Cargar Nuevo Resultado</span>
            </Link>
            <Link
              to="/dashboard/stats"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-[#121C16] hover:bg-[#182D20] text-gray-200 hover:text-white font-bold text-xs sm:text-sm border border-[#126B3F]/60 hover:border-[#12B35B]/60 shadow-sm transition-all active:scale-[0.98] group"
            >
              <Award className="w-4 h-4 text-[#72FD00] group-hover:scale-110 transition-transform duration-200 shrink-0" />
              <span>Estadísticas & Análisis</span>
            </Link>
            <Link
              to="/dashboard/notes"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-[#121C16] hover:bg-[#182D20] text-gray-200 hover:text-white font-bold text-xs sm:text-sm border border-[#126B3F]/60 hover:border-[#12B35B]/60 shadow-sm transition-all active:scale-[0.98] group"
            >
              <FileText className="w-4 h-4 text-[#72FD00] group-hover:scale-110 transition-transform duration-200 shrink-0" />
              <span>Estrategias & Notas</span>
            </Link>
          </div>
        </Card>
      </div>

      {/* RECENT SCRIMS TABLE */}
      <Card glow="purple" className="space-y-4 p-4 sm:p-6">
        <CardHeader className="flex items-center justify-between gap-2 pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg min-w-0">
            <Award className="w-5 h-5 text-[#12B35B] shrink-0" />
            <span className="leading-snug">Historial Reciente de Scrims y Torneos</span>
          </CardTitle>
          <span className="text-xs sm:text-sm text-gray-400 font-medium whitespace-nowrap shrink-0">
            Total: {recentMatches.slice(0, 10).length}
          </span>
        </CardHeader>

        {recentMatches.length > 0 ? (
          <>
            {/* Mobile Card List (avoids horizontal cutoff on small screens) */}
            <div className="md:hidden space-y-2.5">
              {recentMatches.slice(0, 10).map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-[#0D1410] border border-[#182D20] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white text-sm truncate">{m.opponentName}</span>
                    <span
                      className={`font-bold px-2.5 py-0.5 rounded-md text-xs whitespace-nowrap shrink-0 ${
                        m.outcome === 'win'
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30'
                          : m.outcome === 'loss'
                          ? 'bg-red-950/80 text-red-400 border border-red-500/30'
                          : 'bg-amber-950/80 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {m.outcome === 'win' ? 'Victoria' : m.outcome === 'loss' ? 'Derrota' : 'Empate'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs text-gray-400">
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant={m.type === 'tournament' ? 'gold' : 'purple'} className="text-[10px] px-2 py-0.5 shrink-0">
                        {m.type === 'tournament' ? 'Torneo' : 'Scrim'}
                      </Badge>
                      <span className="text-gray-300 truncate">
                        {m.maps?.map((map) => map.mapName).join(', ') || 'N/A'} ({m.overallScore})
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-gray-400 whitespace-nowrap shrink-0">{m.date}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm text-gray-300">
                <thead className="bg-[#0D1410] text-gray-400 uppercase font-semibold text-xs border-b border-[#182D20]">
                  <tr>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Fecha</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Rival</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Tipo</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Mapas / Score</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#182D20]">
                  {recentMatches.slice(0, 10).map((m) => (
                    <tr key={m.id} className="hover:bg-[#182D20]/40 transition-colors">
                      <td className="p-3.5 sm:p-4 font-medium text-gray-400 whitespace-nowrap">{m.date}</td>
                      <td className="p-3.5 sm:p-4 font-bold text-white">{m.opponentName}</td>
                      <td className="p-3.5 sm:p-4 whitespace-nowrap">
                        <Badge variant={m.type === 'tournament' ? 'gold' : 'purple'}>
                          {m.type === 'tournament' ? 'Torneo' : 'Scrim'}
                        </Badge>
                      </td>
                      <td className="p-3.5 sm:p-4 text-gray-300">
                        {m.maps?.map((map) => map.mapName).join(', ') || 'N/A'} ({m.overallScore})
                      </td>
                      <td className="p-3.5 sm:p-4 whitespace-nowrap">
                        <span
                          className={`font-bold px-2.5 py-1 rounded-md text-xs ${
                            m.outcome === 'win'
                              ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/30'
                              : m.outcome === 'loss'
                              ? 'bg-red-950/80 text-red-400 border border-red-500/30'
                              : 'bg-amber-950/80 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {m.outcome === 'win' ? 'Victoria' : m.outcome === 'loss' ? 'Derrota' : 'Empate'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="p-8 text-center bg-[#080B09]/40 border border-dashed border-[#126B3F]/40 rounded-xl space-y-3">
            <p className="text-xs sm:text-sm text-gray-400">Aún no hay partidas o scrims registradas.</p>
            <Link to="/dashboard/scrims/new">
              <Button variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                Cargar Primer Partido
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};
