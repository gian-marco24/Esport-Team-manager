export interface TeamBranding {
  id: string;
  name: string;
  shortName: string;
  tag: string;
  slogan: string;
  description: string;
  logoUrl?: string;
  colors: {
    magenta: string;
    crimson: string;
    deepPlum: string;
    brightPink: string;
    roseAccent: string;
    obsidianBlack: string;
  };
  game: string;
  establishedYear: number;
}

export const COMPLETOS_GAMING_TEAM: TeamBranding = {
  id: 'completos-gaming',
  name: 'Completos Gaming',
  shortName: 'Completos',
  tag: 'CG',
  slogan: 'Play Hard, Stay Complete',
  description: 'Equipo profesional de Esports de alto rendimiento especializado en competencias estratégicas y tácticas.',
  colors: {
    magenta: '#E6196A',
    crimson: '#8C124A',
    deepPlum: '#24111D',
    brightPink: '#FF5C9E',
    roseAccent: '#B81458',
    obsidianBlack: '#0A090C',
  },
  logoUrl: '/logo.png',
  game: 'VALORANT / League of Legends',
  establishedYear: 2024,
};

export const CURRENT_TEAM = COMPLETOS_GAMING_TEAM;
