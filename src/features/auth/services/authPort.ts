import type { User, LoginFormData, RegisterFormData } from '../types';

export interface IAuthPort {
  login(credentials: LoginFormData): Promise<User>;
  register(data: RegisterFormData): Promise<User>;
  logout(): Promise<void>;
  sendPasswordReset(email: string): Promise<void>;
  verifyPasswordResetCode(code: string): Promise<string>;
  confirmPasswordReset(code: string, newPassword: string): Promise<void>;
  getCurrentUser(): Promise<User | null>;
  onAuthStateChanged(callback: (user: User | null) => void): () => void;
  updateProfile(userId: string, data: { displayName?: string; gameTag?: string }): Promise<User>;
}
