import type { IAuthPort } from './authPort';
import type { User, LoginFormData, RegisterFormData, UserRole } from '../types';
import { COMPLETOS_GAMING_TEAM } from '../../teams/config/currentTeam.config';
import { teamService } from '../../teams/services/teamService';
import type { TeamMember, TeamRole } from '../../teams/types';

const MOCK_STORAGE_KEY = 'urs_gamara_mock_users';
const MOCK_SESSION_KEY = 'urs_gamara_mock_session';

const defaultStats = {
  kda: '0.00',
  winrate: 0,
  matchesPlayed: 0,
  hsPercentage: 0,
  mvpCount: 0,
  mainAgentOrHero: 'Por definir',
};

const defaultUsers: Record<string, User> = {};

export class MockAuthAdapter implements IAuthPort {
  private listeners: Array<(user: User | null) => void> = [];

  private getStoredUsers(): Record<string, User> {
    try {
      const data = localStorage.getItem(MOCK_STORAGE_KEY);
      return data ? { ...defaultUsers, ...JSON.parse(data) } : defaultUsers;
    } catch {
      return defaultUsers;
    }
  }

  private saveUsers(users: Record<string, User>) {
    try {
      localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
      console.error('Failed to save mock user:', e);
    }
  }

  private getStoredSession(): User | null {
    try {
      const data = localStorage.getItem(MOCK_SESSION_KEY);
      if (!data) return null;
      const user: User = JSON.parse(data);

      const revokedStr = localStorage.getItem('urs_gamara_revoked_users');
      if (revokedStr) {
        const revokedList: string[] = JSON.parse(revokedStr);
        if (
          (user.id && revokedList.includes(user.id)) ||
          (user.email && revokedList.includes(user.email.toLowerCase()))
        ) {
          localStorage.removeItem(MOCK_SESSION_KEY);
          return null;
        }
      }

      return user;
    } catch {
      return null;
    }
  }

  private setStoredSession(user: User | null) {
    try {
      if (user) {
        localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(MOCK_SESSION_KEY);
      }
    } catch (e) {
      console.error('Failed to update mock session:', e);
    }
    this.listeners.forEach((fn) => fn(user));
  }

  async login(credentials: LoginFormData): Promise<User> {
    await new Promise((res) => setTimeout(res, 500));
    const emailLower = credentials.email.toLowerCase();
    const isCeo = emailLower === 'gianm2405@gmail.com';

    // Check if revoked
    const revokedStr = localStorage.getItem('urs_gamara_revoked_users');
    if (revokedStr) {
      const revokedList: string[] = JSON.parse(revokedStr);
      if (!isCeo && revokedList.includes(emailLower)) {
        throw new Error('Esta cuenta ha sido eliminada del equipo y ya no tiene acceso a la plataforma.');
      }
    }

    const users = this.getStoredUsers();
    const user = users[emailLower];

    if (!user) {
      if (isCeo) {
        const newUser: User = {
          id: `mock-${Date.now()}`,
          email: credentials.email,
          displayName: 'Zeyn',
          gameTag: undefined,
          role: 'ceo',
          teamRole: 'CEO',
          birthDate: '2007-05-24',
          country: 'Venezuela',
          teamId: COMPLETOS_GAMING_TEAM.id,
          teamName: COMPLETOS_GAMING_TEAM.name,
          position: 'CEO / Propietario',
          stats: defaultStats,
          createdAt: new Date().toISOString(),
        };
        users[emailLower] = newUser;
        this.saveUsers(users);
        this.setStoredSession(newUser);
        return newUser;
      }

      throw new Error('Correo electrónico o contraseña incorrectos, o la cuenta ha sido eliminada.');
    }

    this.setStoredSession(user);
    return user;
  }

  async register(data: RegisterFormData): Promise<User> {
    await new Promise((res) => setTimeout(res, 600));

    // Validate Invitation Code
    const invitation = await teamService.getInvitationByCode(data.code);
    if (!invitation) {
      throw new Error('El código de invitación es inválido.');
    }
    if (invitation.used) {
      throw new Error('Este código de invitación ya fue utilizado.');
    }
    const isExpired = new Date() > new Date(invitation.expiresAt);
    if (isExpired) {
      throw new Error('El código de invitación ha expirado (duración máxima 30 minutos). Solicita uno nuevo al CEO.');
    }

    const users = this.getStoredUsers();

    if (users[data.email.toLowerCase()]) {
      throw new Error('El correo electrónico ya está registrado.');
    }

    const roleToAssign: TeamRole = invitation.teamRole;

    const mappedRole: UserRole =
      roleToAssign === 'CEO'
        ? 'ceo'
        : roleToAssign === 'Player'
        ? 'player'
        : roleToAssign === 'Coach'
        ? 'coach'
        : roleToAssign === 'Manager'
        ? 'manager'
        : 'staff';

    const userId = `usr-${Date.now()}`;
    const cleanTag = data.gameTag?.trim() || undefined;

    const newUser: User = {
      id: userId,
      email: data.email,
      displayName: invitation.nick,
      gameTag: cleanTag,
      role: mappedRole,
      teamRole: roleToAssign,
      birthDate: data.birthDate,
      country: data.country,
      rosterAssignments: [],
      globalSubrole: roleToAssign === 'CEO' ? 'CEO / Propietario' : undefined,
      teamId: COMPLETOS_GAMING_TEAM.id,
      teamName: COMPLETOS_GAMING_TEAM.name,
      position: `${roleToAssign} del equipo`,
      stats: defaultStats,
      createdAt: new Date().toISOString(),
    };

    users[data.email.toLowerCase()] = newUser;
    this.saveUsers(users);

    // Consume invitation
    await teamService.consumeInvitation(data.code);

    // Add to members database list
    const newMember: TeamMember = {
      id: userId,
      email: data.email,
      displayName: invitation.nick,
      gameTag: cleanTag,
      teamRole: roleToAssign,
      rosterAssignments: [],
      birthDate: data.birthDate,
      country: data.country,
      createdAt: new Date().toISOString(),
    };

    const MEMBERS_KEY = 'urs_gamara_members_v2';
    try {
      const storedMembersData = localStorage.getItem(MEMBERS_KEY);
      const membersList: TeamMember[] = storedMembersData ? JSON.parse(storedMembersData) : [];
      membersList.push(newMember);
      localStorage.setItem(MEMBERS_KEY, JSON.stringify(membersList));
    } catch {
      // ignore
    }

    try {
      const revokedKey = 'urs_gamara_revoked_users';
      const storedRevoked = localStorage.getItem(revokedKey);
      if (storedRevoked) {
        const list: string[] = JSON.parse(storedRevoked).filter(
          (x: string) => x !== userId && x !== data.email.toLowerCase()
        );
        localStorage.setItem(revokedKey, JSON.stringify(list));
      }
    } catch {
      // ignore
    }

    this.setStoredSession(newUser);
    return newUser;
  }

  async logout(): Promise<void> {
    await new Promise((res) => setTimeout(res, 200));
    this.setStoredSession(null);
  }

  async sendPasswordReset(email: string): Promise<void> {
    await new Promise((res) => setTimeout(res, 500));
    const emailLower = email.trim().toLowerCase();
    const isCeo = emailLower === 'gianm2405@gmail.com';

    const revokedStr = localStorage.getItem('urs_gamara_revoked_users');
    if (revokedStr) {
      const revokedList: string[] = JSON.parse(revokedStr);
      if (!isCeo && revokedList.includes(emailLower)) {
        throw new Error('Esta cuenta ha sido eliminada del equipo y ya no tiene acceso a la plataforma.');
      }
    }

    const users = this.getStoredUsers();
    if (!isCeo && !users[emailLower]) {
      throw new Error('No encontramos una cuenta registrada con ese correo electrónico.');
    }
  }

  async verifyPasswordResetCode(code: string): Promise<string> {
    await new Promise((res) => setTimeout(res, 300));
    if (!code || code.trim().length < 4) {
      throw new Error('El enlace de recuperación es inválido o ya fue utilizado.');
    }
    return 'jugador@completosgaming.gg';
  }

  async confirmPasswordReset(code: string, newPassword: string): Promise<void> {
    await new Promise((res) => setTimeout(res, 400));
    if (!code || code.trim().length < 4) {
      throw new Error('El enlace de recuperación es inválido o ya fue utilizado.');
    }
    if (newPassword.length < 6) {
      throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
    }
  }

  async getCurrentUser(): Promise<User | null> {
    return this.getStoredSession();
  }

  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this.listeners.push(callback);
    callback(this.getStoredSession());

    return () => {
      this.listeners = this.listeners.filter((l) => l !== callback);
    };
  }

  async updateProfile(userId: string, data: { displayName?: string; gameTag?: string }): Promise<User> {
    await new Promise((res) => setTimeout(res, 250));
    const session = this.getStoredSession();
    const users = this.getStoredUsers();

    let targetEmail = session?.email?.toLowerCase();
    if (!targetEmail) {
      for (const key of Object.keys(users)) {
        if (users[key].id === userId) {
          targetEmail = key;
          break;
        }
      }
    }

    let user = targetEmail ? users[targetEmail] : null;
    if (!user && session) {
      user = session;
    }

    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    if (data.displayName !== undefined && data.displayName.trim() !== '') {
      user.displayName = data.displayName.trim();
    }
    if (data.gameTag !== undefined) {
      user.gameTag = data.gameTag.trim() || undefined;
    }

    if (targetEmail) {
      users[targetEmail] = user;
      this.saveUsers(users);
    }
    this.setStoredSession(user);

    // Update in members list
    const MEMBERS_KEY = 'urs_gamara_members_v2';
    try {
      const storedMembersData = localStorage.getItem(MEMBERS_KEY);
      if (storedMembersData) {
        const membersList: TeamMember[] = JSON.parse(storedMembersData);
        const memberIdx = membersList.findIndex(
          (m) => m.id === userId || (user?.email && m.email.toLowerCase() === user.email.toLowerCase())
        );
        if (memberIdx !== -1) {
          if (data.displayName !== undefined && data.displayName.trim() !== '') {
            membersList[memberIdx].displayName = data.displayName.trim();
          }
          if (data.gameTag !== undefined) {
            membersList[memberIdx].gameTag = data.gameTag.trim() || undefined;
          }
          localStorage.setItem(MEMBERS_KEY, JSON.stringify(membersList));
        }
      }
    } catch (e) {
      console.warn('Failed to update local member nick:', e);
    }

    return user;
  }
}
