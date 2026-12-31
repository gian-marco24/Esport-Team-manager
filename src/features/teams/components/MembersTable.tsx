import React, { useState } from 'react';
import { Users, Search, Crown, Trash2, Edit3, Globe, Calendar, Filter } from 'lucide-react';
import type { TeamMember, Roster, TeamRole } from '../types';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';

interface MembersTableProps {
  members: TeamMember[];
  rosters: Roster[];
  isCeo: boolean;
  onUpdateRole: (memberId: string, newRole: TeamRole) => void;
  onOpenAssignModal: (member: TeamMember) => void;
  onRemoveMember: (memberId: string, nick: string) => void;
}

const TEAM_ROLES: TeamRole[] = ['CEO', 'Player', 'Coach', 'Manager', 'Creador de contenido', 'Staff'];

export const MembersTable: React.FC<MembersTableProps> = ({
  members,
  rosters,
  isCeo,
  onUpdateRole,
  onOpenAssignModal,
  onRemoveMember,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');

  const filteredMembers = members.filter((m) => {
    const matchesSearch =
      m.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.country && m.country.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = roleFilter === 'ALL' || m.teamRole === roleFilter;

    return matchesSearch && matchesRole;
  });

  const getRosterName = (rosterId: string) => {
    const r = rosters.find((item) => item.id === rosterId);
    return r ? r.name : 'Roster Desconocido';
  };

  const getRoleBadgeVariant = (role: TeamRole) => {
    switch (role) {
      case 'CEO':
        return 'gold';
      case 'Player':
        return 'purple';
      case 'Coach':
        return 'outline';
      case 'Manager':
        return 'success';
      case 'Staff':
        return 'dark';
      default:
        return 'purple';
    }
  };

  return (
    <div className="space-y-5 bg-[#0D1410] border border-[#182D20] rounded-2xl p-4 sm:p-6 shadow-xl">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#182D20]">
        <div className="space-y-1">
          <h3 className="text-lg sm:text-xl font-black text-white tracking-wide flex items-center space-x-2.5">
            <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#12B35B]" />
            <span>Integrantes & Plantilla del Equipo ({filteredMembers.length})</span>
          </h3>
          <p className="text-xs sm:text-sm text-gray-400">Listado oficial de todos los miembros registrados en NAJLEPSZYS.</p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar integrante..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#121C16] border border-[#126B3F]/60 rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-gray-100 placeholder-gray-400 focus:outline-none focus:border-[#12B35B]"
            />
          </div>

          <div className="flex items-center space-x-1.5">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-[#121C16] border border-[#126B3F]/60 rounded-xl px-3 py-2.5 text-xs sm:text-sm text-gray-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Todos los roles</option>
              {TEAM_ROLES.map((r) => (
                <option key={r} value={r} className="bg-[#0D1410]">
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table View */}
      <div className="overflow-x-auto rounded-xl border border-[#182D20]">
        <table className="w-full text-left text-xs sm:text-sm text-gray-300 min-w-[680px]">
          <thead className="bg-[#121C16] text-gray-400 uppercase font-bold text-[11px] sm:text-xs tracking-wider border-b border-[#182D20]">
            <tr>
              <th className="py-3.5 px-4 sm:px-5">Integrante</th>
              <th className="py-3.5 px-4 sm:px-5">Rol en el Equipo</th>
              <th className="py-3.5 px-4 sm:px-5">Roster(s) Asignados</th>
              <th className="py-3.5 px-4 sm:px-5">Residencia & Nacimiento</th>
              {isCeo && <th className="py-3.5 px-4 sm:px-5 text-right">Acciones</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#182D20]">
            {filteredMembers.length === 0 ? (
              <tr>
                <td colSpan={isCeo ? 5 : 4} className="py-10 text-center text-gray-500 italic text-sm">
                  No se encontraron integrantes con los filtros aplicados.
                </td>
              </tr>
            ) : (
              filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-[#121C16]/60 transition-colors">
                  {/* Member Name & Email */}
                  <td className="py-4 px-4 sm:px-5">
                    <div className="flex items-center space-x-3.5">
                      <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-[#12B35B] to-[#126B3F] flex items-center justify-center font-bold text-white shadow text-sm sm:text-base shrink-0">
                        {member.displayName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm sm:text-base flex items-center space-x-2">
                          <span>{member.displayName}</span>
                          {member.gameTag && (
                            <span className="text-xs text-[#72FD00] font-mono bg-[#182D20] px-2 py-0.5 rounded border border-[#12B35B]/30">
                              {member.gameTag}
                            </span>
                          )}
                          {member.teamRole === 'CEO' && (
                            <span title="CEO del equipo">
                              <Crown className="w-4 h-4 text-amber-400" />
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-400">{member.email}</span>
                      </div>
                    </div>
                  </td>

                  {/* Team Role */}
                  <td className="py-4 px-4 sm:px-5">
                    {isCeo ? (
                      <select
                        value={member.teamRole}
                        onChange={(e) => onUpdateRole(member.id, e.target.value as TeamRole)}
                        className="bg-[#121C16] border border-[#126B3F]/80 hover:border-[#12B35B] rounded-lg px-3 py-1.5 text-xs sm:text-sm text-white font-semibold cursor-pointer focus:outline-none"
                      >
                        {TEAM_ROLES.map((role) => (
                          <option key={role} value={role} className="bg-[#0D1410]">
                            {role}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <Badge variant={getRoleBadgeVariant(member.teamRole)} className="text-xs font-bold px-3 py-1">
                        {member.teamRole}
                      </Badge>
                    )}
                  </td>

                  {/* Rosters / Subrole assignments */}
                  <td className="py-4 px-4 sm:px-5">
                    {member.teamRole === 'Player' || member.teamRole === 'Coach' ? (
                      member.rosterAssignments && member.rosterAssignments.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {member.rosterAssignments.map((asg, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-[#182D20] border border-[#12B35B]/30 rounded-lg text-xs text-lime-200"
                            >
                              <strong className="text-white">{getRosterName(asg.rosterId)}</strong>
                              <span className="text-gray-400">•</span>
                              <span className="text-[#72FD00] font-semibold">{asg.subrole}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-gray-500 italic">Sin roster asignado</span>
                      )
                    ) : member.globalSubrole ? (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-[#182D20] border border-[#12B35B]/30 rounded-lg text-xs text-lime-200">
                        <span className="text-gray-300">Función:</span>
                        <strong className="text-[#72FD00]">{member.globalSubrole}</strong>
                      </span>
                    ) : (
                      <span className="text-xs text-gray-500 italic">Plantilla general</span>
                    )}
                  </td>

                  {/* Residence & Birth Date */}
                  <td className="py-4 px-4 sm:px-5">
                    <div className="space-y-1 text-xs">
                      {member.country && (
                        <div className="flex items-center space-x-1.5 text-gray-200 font-medium">
                          <Globe className="w-3.5 h-3.5 text-[#72FD00]" />
                          <span>{member.country}</span>
                        </div>
                      )}
                      {member.birthDate && (
                        <div className="flex items-center space-x-1.5 text-gray-400">
                          <Calendar className="w-3.5 h-3.5 text-lime-400" />
                          <span>{member.birthDate}</span>
                        </div>
                      )}
                    </div>
                  </td>

                  {/* CEO Actions */}
                  {isCeo && (
                    <td className="py-4 px-4 sm:px-5 text-right">
                      <div className="flex items-center justify-end space-x-2.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onOpenAssignModal(member)}
                          leftIcon={<Edit3 className="w-4 h-4 text-[#72FD00]" />}
                          title="Gestionar Roster"
                        >
                          <span className="hidden sm:inline">Roster</span>
                        </Button>

                        {member.teamRole !== 'CEO' && (
                          <button
                            onClick={() => onRemoveMember(member.id, member.displayName)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-950/40 rounded-lg transition-colors"
                            title="Eliminar integrante"
                          >
                            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
