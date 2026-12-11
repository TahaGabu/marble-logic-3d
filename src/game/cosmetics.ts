import { SkinDef, ThemeDef } from './types';

export const MARBLE_SKINS: SkinDef[] = [
  {
    id: 'neon-cyan',
    name: 'Neon Cyan',
    price: 0,
    color: 0x38bdf8,
    emissive: 0x0284c7,
    metalness: 0.35,
    roughness: 0.15,
    swatchCss: 'radial-gradient(circle at 30% 30%, #bae6fd, #0284c7)'
  },
  {
    id: 'ruby-core',
    name: 'Ruby Core',
    price: 120,
    color: 0xf43f5e,
    emissive: 0x9f1239,
    metalness: 0.45,
    roughness: 0.12,
    swatchCss: 'radial-gradient(circle at 30% 30%, #fda4af, #be123c)'
  },
  {
    id: 'solar-gold',
    name: 'Solar Gold',
    price: 220,
    color: 0xfbbf24,
    emissive: 0xb45309,
    metalness: 0.85,
    roughness: 0.14,
    swatchCss: 'radial-gradient(circle at 30% 30%, #fef08a, #d97706)'
  },
  {
    id: 'emerald-glass',
    name: 'Emerald Orb',
    price: 320,
    color: 0x34d399,
    emissive: 0x065f46,
    metalness: 0.25,
    roughness: 0.08,
    swatchCss: 'radial-gradient(circle at 30% 30%, #a7f3d0, #059669)'
  },
  {
    id: 'void-plasma',
    name: 'Void Plasma',
    price: 450,
    color: 0xa855f7,
    emissive: 0x581c87,
    metalness: 0.65,
    roughness: 0.12,
    swatchCss: 'radial-gradient(circle at 30% 30%, #e9d5ff, #7e22ce)'
  },
  {
    id: 'titanium-chrome',
    name: 'Chrome Pulse',
    price: 600,
    color: 0xf8fafc,
    emissive: 0x475569,
    metalness: 0.95,
    roughness: 0.05,
    swatchCss: 'radial-gradient(circle at 30% 30%, #ffffff, #64748b)'
  }
];

export const ARENA_THEMES: ThemeDef[] = [
  {
    id: 'sky-citadel',
    name: 'Sky Citadel',
    price: 0,
    bgTop: '#172554',
    bgBottom: '#0f172a',
    boardColor: 0x1e293b,
    wallColor: 0x334155,
    accentColor: 0x38bdf8,
    swatchCss: 'linear-gradient(135deg, #38bdf8, #1e293b)'
  },
  {
    id: 'sunset-canyon',
    name: 'Sunset Canyon',
    price: 180,
    bgTop: '#4c1d95',
    bgBottom: '#7c2d12',
    boardColor: 0x3b1d2a,
    wallColor: 0x9a3412,
    accentColor: 0xfb923c,
    swatchCss: 'linear-gradient(135deg, #fb923c, #4c1d95)'
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    price: 350,
    bgTop: '#09090b',
    bgBottom: '#1e1b4b',
    boardColor: 0x18181b,
    wallColor: 0x312e81,
    accentColor: 0xe879f9,
    swatchCss: 'linear-gradient(135deg, #e879f9, #09090b)'
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    price: 500,
    bgTop: '#0c4a6e',
    bgBottom: '#082f49',
    boardColor: 0x164e63,
    wallColor: 0x0e7490,
    accentColor: 0x67e8f9,
    swatchCss: 'linear-gradient(135deg, #67e8f9, #0c4a6e)'
  }
];
