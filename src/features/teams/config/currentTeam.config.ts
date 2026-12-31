export interface TeamBranding {
  id: string;
  name: string;
  shortName: string;
  tag: string;
  slogan: string;
  description: string;
  logoUrl?: string;
  colors: {
    emerald: string;
    pineGreen: string;
    deepForest: string;
    neonLime: string;
    jadeAccent: string;
    obsidianBlack: string;
  };
  game: string;
  establishedYear: number;
}

export const NAJLEPSZYS_TEAM: TeamBranding = {
  id: 'najlepszys',
  name: 'Najlepszys',
  shortName: 'Najlepszys',
  tag: 'NJ',
  slogan: 'Play to Be the Best',
  description: 'Equipo profesional de Esports de alto rendimiento especializado en competencias estratégicas y tácticas.',
  colors: {
    emerald: '#12B35B',
    pineGreen: '#126B3F',
    deepForest: '#182D20',
    neonLime: '#72FD00',
    jadeAccent: '#0E8F4E',
    obsidianBlack: '#080B09',
  },
  logoUrl: '/logo.png',
  game: 'VALORANT / League of Legends',
  establishedYear: 2024,
};

export const CURRENT_TEAM = NAJLEPSZYS_TEAM;
