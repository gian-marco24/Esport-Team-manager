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
import { COMPLETOS_GAMING_TEAM } from '../../teams/config/currentTeam.config';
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
          teamService.getMembers(COMPLETOS_GAMING_TEAM.id),
          teamService.getRosters(COMPLETOS_GAMING_TEAM.id),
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
      <div className="bg-gradient-to-r from-[#24111D] via-[#8C124A]/80 to-[#24111D] border border-[#E6196A]/30 rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
        <div className="absolute right-4 bottom-0 opacity-10 pointer-events-none">
          <Trophy className="w-64 h-64 text-[#FF5C9E]" />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center space-x-2">
              <Badge variant="gold" className="text-xs">
                {user?.role || 'Jugador'}
              </Badge>
              <span className="text-sm text-[#FF5C9E] font-bold">• {COMPLETOS_GAMING_TEAM.name}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-wide">
              Bienvenido, {user?.displayName || 'Integrante'}
            </h1>
            <p className="text-sm text-gray-300">
              Posición: <strong className="text-white">{user?.position || 'Miembro Oficial'}</strong>
            </p>
          </div>

          <div className="flex items-center space-x-3.5 shrink-0">
            <div className="px-5 py-3 bg-[#0A090C]/80 border border-[#E6196A]/40 rounded-xl text-center">
              <p className="text-xs text-gray-400 font-semibold uppercase">Winrate Equipo</p>
              <p className="text-xl sm:text-2xl font-black text-[#FF5C9E]">{teamOverview.winRate}%</p>
            </div>
            <div className="px-5 py-3 bg-[#0A090C]/80 border border-[#E6196A]/40 rounded-xl text-center">
              <p className="text-xs text-gray-400 font-semibold uppercase">Mapas Registrados</p>
              <p className="text-xl sm:text-2xl font-black text-[#E6196A]">{teamOverview.totalMatches}</p>
            </div>
          </div>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <Card glow="purple" className="flex items-center space-x-4 p-5 sm:p-6">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[#8C124A]/60 border border-[#E6196A]/40 flex items-center justify-center text-[#E6196A] shrink-0">
            <Swords className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <p className="text-xs sm:text-sm text-gray-400 font-medium">Mapas Jugados</p>
            <p className="text-2xl sm:text-3xl font-black text-white">{teamOverview.totalMatches}</p>
            <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
              <TrendingUp className="w-3.5 h-3.5" /> Mapas disputados
            </p>
          </div>
        </Card>

        <Card glow="gold" className="flex items-center space-x-4 p-5 sm:p-6">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[#B81458]/30 border border-[#FF5C9E]/40 flex items-center justify-center text-[#FF5C9E] shrink-0">
            <Trophy className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <p className="text-xs sm:text-sm text-gray-400 font-medium">Victorias</p>
            <p className="text-2xl sm:text-3xl font-black text-white">{teamOverview.wins}</p>
            <p className="text-xs text-[#FF5C9E] font-semibold mt-0.5">Mapas ganados</p>
          </div>
        </Card>

        <Card glow="purple" className="flex items-center space-x-4 p-5 sm:p-6">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[#8C124A]/60 border border-[#E6196A]/40 flex items-center justify-center text-[#E6196A] shrink-0">
            <Target className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <p className="text-xs sm:text-sm text-gray-400 font-medium">Derrotas</p>
            <p className="text-2xl sm:text-3xl font-black text-white">{teamOverview.losses}</p>
            <p className="text-xs text-pink-300 font-semibold mt-0.5">Mapas perdidos</p>
          </div>
        </Card>

        <Card glow="gold" className="flex items-center space-x-4 p-5 sm:p-6">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-xl bg-[#B81458]/30 border border-[#FF5C9E]/40 flex items-center justify-center text-[#FF5C9E] shrink-0">
            <Flame className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <p className="text-xs sm:text-sm text-gray-400 font-medium">Winrate Global</p>
            <p className="text-2xl sm:text-3xl font-black text-white">{teamOverview.winRate}%</p>
            <p className="text-xs text-emerald-400 font-semibold mt-0.5">Efectividad del equipo</p>
          </div>
        </Card>
      </div>

      {/* TOP 5 KDA PLAYERS ROW (5 CARDS SIDE BY SIDE / STACKED ON MOBILE) */}
      <Card glow="purple" className="space-y-4 p-5 sm:p-6">
        <CardHeader className="p-0 border-b border-[#24111D] pb-3.5 flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-white text-base sm:text-lg">
            <Crosshair className="w-5 h-5 text-[#E6196A]" />
            <span>Top Rendimiento KDA del Equipo</span>
          </CardTitle>
          <Link
            to="/dashboard/stats"
            className="text-xs sm:text-sm text-[#FF5C9E] hover:underline font-semibold flex items-center gap-1"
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
                  className="p-4 bg-[#120E14] hover:bg-[#18121B] border border-[#8C124A]/40 hover:border-[#E6196A] rounded-xl flex flex-col justify-between space-y-3.5 transition-all group shadow-sm"
                >
                  {/* Top: Rank Badge & Avatar */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#24111D] border border-[#E6196A]/50 flex items-center justify-center font-black text-sm text-[#FF5C9E] overflow-hidden shrink-0">
                        {p.avatarUrl ? (
                          <img src={p.avatarUrl} alt={p.displayName} className="w-full h-full object-cover" />
                        ) : (
                          p.displayName.slice(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-white text-sm truncate group-hover:text-[#FF5C9E] transition-colors">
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
                          ? 'bg-amber-950 text-[#FF5C9E] border border-amber-500/40'
                          : idx === 1
                          ? 'bg-gray-800 text-gray-200 border border-gray-600'
                          : idx === 2
                          ? 'bg-amber-950/60 text-amber-400 border border-amber-800/40'
                          : 'bg-[#24111D] text-gray-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                  </div>

                  {/* Middle: KDA Big Metric */}
                  <div className="p-3 bg-[#0A090C]/80 rounded-xl border border-[#24111D] text-center space-y-0.5">
                    <p className="text-xs text-gray-400 uppercase font-semibold">Promedio KDA</p>
                    <p className="text-xl sm:text-2xl font-black text-[#FF5C9E]">{p.kdaRatio.toFixed(2)}</p>
                    <p className="text-xs text-gray-300 font-mono font-medium">{p.formattedKda}</p>
                  </div>

                  {/* Bottom: Roster, Role & Main Agent */}
                  <div className="space-y-2 text-xs pt-1.5 border-t border-[#24111D]">
                    <div className="flex items-center justify-between text-gray-300">
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <Gamepad2 className="w-3.5 h-3.5 text-[#E6196A]" /> Roster:
                      </span>
                      <span className="font-bold text-white truncate max-w-[100px]">{rosterName}</span>
                    </div>

                    <div className="flex items-center justify-between text-gray-300">
                      <span className="text-xs text-gray-400">Rol:</span>
                      <span className="font-semibold text-pink-300 truncate max-w-[100px]">{position}</span>
                    </div>

                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-xs text-gray-400">Agente Top:</span>
                      <div className="flex items-center space-x-1.5 min-w-0">
                        {p.mostPlayedAgentIcon && (
                          <img
                            src={p.mostPlayedAgentIcon}
                            alt={p.mostPlayedAgent || 'Agente'}
                            className="w-4.5 h-4.5 rounded-full bg-[#24111D] object-contain shrink-0 border border-[#E6196A]/40"
                          />
                        )}
                        <span className="font-bold text-[#FF5C9E] text-xs truncate max-w-[80px]">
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
          <div className="py-10 text-center bg-[#0A090C]/40 border border-dashed border-[#8C124A]/40 rounded-xl space-y-2">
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
              <CardTitle className="flex items-center gap-2 text-[#FF5C9E] text-base sm:text-lg">
                <Calendar className="w-5 h-5" />
                <span>Próximo Enfrentamiento</span>
              </CardTitle>
              <Badge variant="gold">Oficial</Badge>
            </CardHeader>

            {teamOverview.nextMatch ? (
              <div className="space-y-3 text-center py-6 bg-[#0A090C]/60 rounded-xl border border-[#B81458]/30">
                <p className="text-xs sm:text-sm text-gray-400 font-semibold uppercase">{teamOverview.nextMatch.tournament}</p>
                <div className="flex items-center justify-center space-x-4">
                  <span className="font-extrabold text-white text-lg sm:text-xl">{COMPLETOS_GAMING_TEAM.name}</span>
                  <span className="text-xs sm:text-sm text-[#FF5C9E] font-bold px-2.5 py-1 bg-[#24111D] rounded-lg">VS</span>
                  <span className="font-extrabold text-white text-lg sm:text-xl">{teamOverview.nextMatch.opponent}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#FF5C9E] font-medium">{teamOverview.nextMatch.date}</p>
              </div>
            ) : (
              <div className="text-center py-8 bg-[#0A090C]/40 rounded-xl border border-dashed border-[#B81458]/30 space-y-1.5">
                <p className="text-sm text-gray-400 font-medium">Sin partidos próximos agendados</p>
                <p className="text-xs text-gray-500">Consulta el calendario del equipo.</p>
              </div>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <Link to="/dashboard/schedule">
              <Button variant="outline" size="sm" leftIcon={<Calendar className="w-4 h-4 text-[#FF5C9E]" />}>
                Ver Calendario Completo
              </Button>
            </Link>
          </div>
        </Card>

        {/* Action Center Card */}
        <Card glow="purple" className="p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <CardTitle className="flex items-center gap-2 text-white text-base">
              <Sparkles className="w-4.5 h-4.5 text-[#E6196A]" />
              <span>Accesos Rápidos</span>
            </CardTitle>
            <p className="text-xs sm:text-sm text-gray-400 leading-relaxed">
              Carga nuevos resultados con escaneo OCR o revisa el rendimiento global de los integrantes.
            </p>
          </div>

          <div className="space-y-2.5 pt-2">
            <Link
              to="/dashboard/scrims/new"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#E6196A] to-[#B81458] hover:from-[#FF3B8D] hover:to-[#D11560] text-white font-bold text-xs sm:text-sm shadow-lg shadow-[#E6196A]/20 border border-[#E6196A]/40 transition-all active:scale-[0.98] group"
            >
              <Plus className="w-4 h-4 text-[#FF5C9E] group-hover:rotate-90 transition-transform duration-200 shrink-0" />
              <span>Cargar Nuevo Resultado</span>
            </Link>
            <Link
              to="/dashboard/stats"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-[#18121B] hover:bg-[#24111D] text-gray-200 hover:text-white font-bold text-xs sm:text-sm border border-[#8C124A]/60 hover:border-[#E6196A]/60 shadow-sm transition-all active:scale-[0.98] group"
            >
              <Award className="w-4 h-4 text-[#FF5C9E] group-hover:scale-110 transition-transform duration-200 shrink-0" />
              <span>Estadísticas & Análisis</span>
            </Link>
            <Link
              to="/dashboard/notes"
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 rounded-xl bg-[#18121B] hover:bg-[#24111D] text-gray-200 hover:text-white font-bold text-xs sm:text-sm border border-[#8C124A]/60 hover:border-[#E6196A]/60 shadow-sm transition-all active:scale-[0.98] group"
            >
              <FileText className="w-4 h-4 text-[#FF5C9E] group-hover:scale-110 transition-transform duration-200 shrink-0" />
              <span>Estrategias & Notas</span>
            </Link>
          </div>
        </Card>
      </div>

      {/* RECENT SCRIMS TABLE */}
      <Card glow="purple" className="space-y-4 p-5 sm:p-6">
        <CardHeader className="flex items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Award className="w-5 h-5 text-[#E6196A]" />
            <span>Historial Reciente de Scrims y Torneos</span>
          </CardTitle>
          <span className="text-xs sm:text-sm text-gray-400 font-medium">Total: {recentMatches.slice(0, 10).length}</span>
        </CardHeader>

        {recentMatches.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm text-gray-300">
              <thead className="bg-[#120E14] text-gray-400 uppercase font-semibold text-xs border-b border-[#24111D]">
                <tr>
                  <th className="p-3.5 sm:p-4">Fecha</th>
                  <th className="p-3.5 sm:p-4">Rival</th>
                  <th className="p-3.5 sm:p-4">Tipo</th>
                  <th className="p-3.5 sm:p-4">Mapas / Score</th>
                  <th className="p-3.5 sm:p-4">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24111D]">
                {recentMatches.slice(0, 10).map((m) => (
                  <tr key={m.id} className="hover:bg-[#24111D]/40 transition-colors">
                    <td className="p-3.5 sm:p-4 font-medium text-gray-400">{m.date}</td>
                    <td className="p-3.5 sm:p-4 font-bold text-white">{m.opponentName}</td>
                    <td className="p-3.5 sm:p-4">
                      <Badge variant={m.type === 'tournament' ? 'gold' : 'purple'}>
                        {m.type === 'tournament' ? 'Torneo' : 'Scrim'}
                      </Badge>
                    </td>
                    <td className="p-3.5 sm:p-4 text-gray-300">
                      {m.maps?.map((map) => map.mapName).join(', ') || 'N/A'} ({m.overallScore})
                    </td>
                    <td className="p-3.5 sm:p-4">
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
        ) : (
          <div className="p-8 text-center bg-[#0A090C]/40 border border-dashed border-[#8C124A]/40 rounded-xl space-y-3">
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
