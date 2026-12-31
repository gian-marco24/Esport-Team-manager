import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  User,
  Crown,
  Shield,
  Video,
  UserCog,
  Search,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import type { TeamMember, Roster } from '../../teams/types';
import { TacticalChatView } from './TacticalChatView';
import { useAuthContext } from '../../../app/providers/AuthProvider';
import { Badge } from '../../../components/ui/Badge';

interface IndividualNotesTabProps {
  roster: Roster | null;
  rosterId: string;
  members: TeamMember[];
}

interface RankedMember {
  member: TeamMember;
  rank: number;
  categoryLabel: string;
  roleBadgeText: string;
  roleVariant: 'gold' | 'purple' | 'emerald' | 'blue' | 'dark';
}

export const IndividualNotesTab: React.FC<IndividualNotesTabProps> = ({
  roster: _roster,
  rosterId,
  members,
}) => {
  const { user } = useAuthContext();
  const [selectedTargetId, setSelectedTargetId] = useState<string>('self');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(false);

  const handleSelectTarget = (targetId: string) => {
    setSelectedTargetId(targetId);
    setMobileShowChat(true);
  };

  // Determine hierarchy rank for each member
  // 1: CEO, 2: Player Titular, 3: Player Suplente, 4: Manager, 5: Staff / Coach, 6: Creador de Contenido, 7: Other
  const rankedMembers = useMemo(() => {
    if (!members) return [];

    const isSelf = (m: TeamMember) => {
      if (!user) return false;
      if (user.id && (m.id === user.id || (m as any).userId === user.id)) return true;
      if (user.email && m.email && m.email.trim().toLowerCase() === user.email.trim().toLowerCase()) return true;
      if (
        user.displayName &&
        m.displayName &&
        m.displayName.trim().toLowerCase() === user.displayName.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    };

    const otherMembers = members.filter((m) => !isSelf(m));

    // Deduplicate any repeated members by email or name
    const uniqueOtherMembers: TeamMember[] = [];
    const seenEmails = new Set<string>();
    const seenNames = new Set<string>();

    for (const m of otherMembers) {
      const emailClean = m.email ? m.email.trim().toLowerCase() : '';
      const nameClean = m.displayName ? m.displayName.trim().toLowerCase() : '';

      if (emailClean && seenEmails.has(emailClean)) continue;
      if (nameClean && seenNames.has(nameClean)) continue;

      if (emailClean) seenEmails.add(emailClean);
      if (nameClean) seenNames.add(nameClean);

      uniqueOtherMembers.push(m);
    }

    const mapped: RankedMember[] = uniqueOtherMembers.map((m) => {
      const isCeo = m.teamRole === 'CEO';
      const isCoach = m.teamRole === 'Coach';
      const isManager = m.teamRole === 'Manager';
      const isCreator = m.teamRole === 'Creador de contenido';
      const isStaff = m.teamRole === 'Staff';
      const isPlayer = m.teamRole === 'Player';

      const rosterAsg = m.rosterAssignments?.find((a) => a.rosterId === rosterId);
      const subrole = rosterAsg?.subrole || '';
      const isTitular =
        subrole.toLowerCase().includes('titular') ||
        (!subrole && isPlayer);
      const isSuplente = subrole.toLowerCase().includes('suplente');

      let rank = 7;
      let categoryLabel = 'Otros Integrantes';
      let roleBadgeText: string = m.teamRole || 'Miembro';
      let roleVariant: RankedMember['roleVariant'] = 'dark';

      if (isCeo) {
        rank = 1;
        categoryLabel = 'Dirección / CEO';
        roleBadgeText = 'CEO';
        roleVariant = 'gold';
      } else if (isPlayer && isTitular && !isSuplente) {
        rank = 2;
        categoryLabel = 'Jugadores Titulares';
        roleBadgeText = 'Titular';
        roleVariant = 'gold';
      } else if (isPlayer && isSuplente) {
        rank = 3;
        categoryLabel = 'Jugadores Suplentes';
        roleBadgeText = 'Suplente';
        roleVariant = 'purple';
      } else if (isManager) {
        rank = 4;
        categoryLabel = 'Managers';
        roleBadgeText = 'Manager';
        roleVariant = 'blue';
      } else if (isCoach || isStaff) {
        rank = 5;
        categoryLabel = 'Cuerpo Técnico & Staff';
        roleBadgeText = isCoach ? 'Coach' : 'Staff';
        roleVariant = 'purple';
      } else if (isCreator) {
        rank = 6;
        categoryLabel = 'Creadores de Contenido';
        roleBadgeText = 'Creador';
        roleVariant = 'emerald';
      }

      return {
        member: m,
        rank,
        categoryLabel,
        roleBadgeText,
        roleVariant,
      };
    });

    // Sort by rank ascending, then by name ascending
    mapped.sort((a, b) => {
      if (a.rank !== b.rank) {
        return a.rank - b.rank;
      }
      return a.member.displayName.localeCompare(b.member.displayName);
    });

    return mapped;
  }, [members, user, rosterId]);

  // Filter list by search term
  const filteredRankedMembers = useMemo(() => {
    if (!searchQuery.trim()) return rankedMembers;
    const q = searchQuery.toLowerCase();
    return rankedMembers.filter(
      (r) =>
        r.member.displayName.toLowerCase().includes(q) ||
        r.roleBadgeText.toLowerCase().includes(q) ||
        r.categoryLabel.toLowerCase().includes(q)
    );
  }, [rankedMembers, searchQuery]);

  // Selected target member
  const selectedMemberData = useMemo(() => {
    if (selectedTargetId === 'self') return null;
    return rankedMembers.find((r) => r.member.id === selectedTargetId) || null;
  }, [selectedTargetId, rankedMembers]);

  // Resolve deterministic channel ID
  const activeChannelId = useMemo(() => {
    if (!user) return 'notes-anonymous';
    if (selectedTargetId === 'self') {
      return `notes-user-${user.id}-self`;
    }
    // Deterministic 1-on-1 direct channel between 2 users
    const sortedIds = [user.id, selectedTargetId].sort();
    return `dm-1on1-${sortedIds[0]}-${sortedIds[1]}`;
  }, [user, selectedTargetId]);

  return (
    <div className="bg-[#0D1410] border border-[#182D20] rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-2xl space-y-4 sm:space-y-5">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 pb-3.5 sm:pb-4 border-b border-[#182D20]">
        <div className="flex items-start sm:items-center space-x-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-[#126B3F]/40 border border-[#12B35B]/40 flex items-center justify-center text-[#72FD00] shadow-lg shrink-0">
            <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 space-y-1">
            <div className="flex items-center flex-wrap gap-2">
              <h3 className="text-base sm:text-xl font-black text-white tracking-wide leading-tight">
                Anotaciones Individuales & Canales 1 a 1
              </h3>
              <Badge variant="purple" className="text-[11px] sm:text-xs px-2 py-0.5 font-bold shrink-0">
                Individuales
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-gray-400">
              Espacio privado de notas contigo mismo ("Yo") y canales confidenciales ordenados por rol con todo el equipo.
            </p>
          </div>
        </div>

        <div className="text-xs sm:text-sm text-gray-400 shrink-0">
          Contactos disponibles: <strong className="text-white">{rankedMembers.length + 1}</strong>
        </div>
      </div>

      {/* Main Box: Mobile toggles between Contacts List and Full-Height Chat; Desktop shows side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:h-[680px] lg:h-[750px]">
        {/* Left Side: Users list */}
        <div
          className={`${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          } md:col-span-4 lg:col-span-3 bg-[#080B09] border border-[#182D20] rounded-2xl p-3 flex-col space-y-2.5 overflow-hidden shadow-inner max-h-[68dvh] md:max-h-none md:h-full`}
        >
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar integrante..."
              className="w-full bg-[#0D1410] border border-[#182D20] rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#12B35B]"
            />
          </div>

          {/* List Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 select-none">
            {/* 1. ALWAYS FIRST: "Yo" (User's own chat) */}
            <button
              onClick={() => handleSelectTarget('self')}
              className={`w-full p-3 rounded-xl text-left flex items-center justify-between border transition-all ${
                selectedTargetId === 'self'
                  ? 'bg-gradient-to-r from-[#126B3F] to-[#182D20] border-[#72FD00] text-white shadow-lg shadow-[#12B35B]/20 ring-1 ring-[#72FD00]/50'
                  : 'bg-[#121C16] border-[#126B3F]/40 text-gray-200 hover:bg-[#182D20]'
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0 shadow ${
                    selectedTargetId === 'self'
                      ? 'bg-[#72FD00] text-black'
                      : 'bg-gradient-to-br from-[#12B35B] to-[#72FD00] text-white'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs sm:text-sm font-black truncate text-white">Yo</span>
                    <span className="text-[10px] text-[#72FD00] font-bold">(Tú)</span>
                  </div>
                  <span className="text-[11px] text-gray-400 block truncate">
                    Mi libreta & apuntes personales
                  </span>
                </div>
              </div>

              {selectedTargetId === 'self' ? (
                <span className="w-2.5 h-2.5 rounded-full bg-[#72FD00] animate-pulse shrink-0" />
              ) : (
                <Badge variant="gold" className="text-[9px] px-1.5 py-0 font-bold shrink-0">
                  Personal
                </Badge>
              )}
            </button>

            {/* Separator / Category Header */}
            <div className="pt-2.5 pb-1 px-1 flex items-center justify-between text-[10px] font-bold text-gray-500 uppercase tracking-wider border-t border-white/[0.06]">
              <span>Directorio del Club</span>
              <span>{filteredRankedMembers.length}</span>
            </div>

            {/* Rendered Member Cards Ordered strictly by Role */}
            {filteredRankedMembers.length === 0 ? (
              <div className="p-4 text-center text-xs sm:text-sm text-gray-500">
                No se encontraron integrantes.
              </div>
            ) : (
              filteredRankedMembers.map((item, idx) => {
                const isActive = item.member.id === selectedTargetId;
                const prevItem = filteredRankedMembers[idx - 1];
                const showGroupHeader = !prevItem || prevItem.rank !== item.rank;

                return (
                  <React.Fragment key={item.member.id}>
                    {showGroupHeader && !searchQuery && (
                      <div className="pt-2.5 pb-1 px-1 text-[10px] font-bold text-[#72FD00]/80 uppercase tracking-wider flex items-center space-x-1.5">
                        {item.rank === 1 && <Crown className="w-3 h-3 text-[#72FD00]" />}
                        {item.rank === 2 && <Shield className="w-3 h-3 text-[#72FD00]" />}
                        {item.rank === 4 && <UserCog className="w-3 h-3 text-blue-400" />}
                        {item.rank === 5 && <UserCheck className="w-3 h-3 text-[#12B35B]" />}
                        {item.rank === 6 && <Video className="w-3 h-3 text-emerald-400" />}
                        <span>{item.categoryLabel}</span>
                      </div>
                    )}

                    <button
                      onClick={() => handleSelectTarget(item.member.id)}
                      className={`w-full p-2.5 sm:p-3 rounded-xl text-left flex items-center justify-between border transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-[#126B3F] to-[#182D20] border-[#72FD00] text-white shadow-md shadow-[#12B35B]/20 ring-1 ring-[#72FD00]/40'
                          : 'bg-[#0D1410]/70 border-[#182D20] text-gray-300 hover:bg-[#121C16] hover:border-[#126B3F]'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            isActive
                              ? 'bg-[#72FD00] text-black'
                              : item.rank === 1
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-gradient-to-br from-[#12B35B] to-[#126B3F] text-white'
                          }`}
                        >
                          {item.member.displayName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs sm:text-sm font-bold block truncate">
                            {item.member.displayName}
                          </span>
                          <div className="flex items-center space-x-1 mt-0.5">
                            <Badge
                              variant={item.roleVariant}
                              className="text-[9px] px-1.5 py-0 font-bold"
                            >
                              {item.roleBadgeText}
                            </Badge>
                          </div>
                        </div>
                      </div>

                      {isActive ? (
                        <ChevronRight className="w-4 h-4 text-[#72FD00] shrink-0" />
                      ) : null}
                    </button>
                  </React.Fragment>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Tactical Chat View for Selected Contact */}
        <div
          className={`${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          } flex-col md:col-span-8 lg:col-span-9 h-[72dvh] min-h-[460px] md:h-full md:min-h-0 gap-2.5`}
        >
          {/* Mobile Back to Contacts Button */}
          <button
            type="button"
            onClick={() => setMobileShowChat(false)}
            className="md:hidden inline-flex items-center self-start gap-1.5 px-3 py-1.5 rounded-xl bg-[#121C16] border border-[#126B3F]/60 text-xs font-bold text-[#72FD00] hover:bg-[#182D20] transition-colors shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Volver a Contactos</span>
          </button>

          <div className="flex-1 min-h-0">
            {selectedTargetId === 'self' ? (
              <TacticalChatView
                key="notes-self"
                channelId={activeChannelId}
                title="Anotaciones Personales (Yo)"
                subtitle="Tu espacio privado para borradores, recordatorios, análisis y notas tácticas."
                badgeLabel="Mi Libreta"
                icon={<Sparkles className="w-4 h-4 text-[#72FD00]" />}
                emptyPlaceholderMessage="Tu canal personal está listo. Escribe notas tácticas, adjunta imágenes o crea tareas."
                allowTasks={true}
              />
            ) : selectedMemberData ? (
              <TacticalChatView
                key={activeChannelId}
                channelId={activeChannelId}
                title={`Anotaciones con ${selectedMemberData.member.displayName}`}
                subtitle={`Canal confidencial 1 a 1 entre ${user?.displayName || 'Tú'} y ${
                  selectedMemberData.member.displayName
                } (${selectedMemberData.roleBadgeText}).`}
                badgeLabel={selectedMemberData.roleBadgeText}
                icon={
                  selectedMemberData.rank === 1 ? (
                    <Crown className="w-4 h-4 text-[#72FD00]" />
                  ) : (
                    <User className="w-4 h-4 text-[#72FD00]" />
                  )
                }
                emptyPlaceholderMessage={`No hay notas ni mensajes registrados con ${selectedMemberData.member.displayName}. Escribe un apunte o asigna una tarea de análisis.`}
                allowTasks={true}
                peerUser={{
                  id: selectedMemberData.member.id,
                  displayName: selectedMemberData.member.displayName,
                  role: selectedMemberData.roleBadgeText,
                  avatarUrl: selectedMemberData.member.avatarUrl,
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-xs sm:text-sm text-gray-500">
                Selecciona un integrante a la izquierda.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
