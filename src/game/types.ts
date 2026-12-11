export type Vec3 = [number, number, number];

export interface WallDef {
  pos: Vec3;
  size: Vec3;
  rotY?: number;
}

export interface BumperDef {
  pos: Vec3;
  radius: number;
  strength?: number;
}

export interface GlassBlockDef {
  pos: Vec3;
  size: Vec3;
}

export interface MagnetDef {
  pos: Vec3;
  radius: number;
  strength: number; // positive = attract, negative = repel
}

export interface PortalPairDef {
  entry: Vec3;
  exit: Vec3;
  color: number;
}

export interface AntiGravZoneDef {
  pos: Vec3;
  size: Vec3;
  liftForce: number;
}

export interface MovingWallDef {
  start: Vec3;
  end: Vec3;
  size: Vec3;
  speed: number;
}

export interface BouncePadDef {
  pos: Vec3;
  size: Vec3;
  boost: Vec3;
}

export interface LevelDef {
  id: number;
  name: string;
  parShots: number;
  maxShots: number;
  boardSize: [number, number]; // width (X), depth (Z)
  start: Vec3;
  goal: Vec3;
  hintImpulse: [number, number]; // [vx, vz] optimal first shot for Hint ad
  walls?: WallDef[];
  bumpers?: BumperDef[];
  glass?: GlassBlockDef[];
  magnets?: MagnetDef[];
  portals?: PortalPairDef[];
  antiGrav?: AntiGravZoneDef[];
  movers?: MovingWallDef[];
  bouncePads?: BouncePadDef[];
}

export interface SkinDef {
  id: string;
  name: string;
  price: number;
  color: number;
  emissive: number;
  metalness: number;
  roughness: number;
  swatchCss: string;
}

export interface ThemeDef {
  id: string;
  name: string;
  price: number;
  bgTop: string;
  bgBottom: string;
  boardColor: number;
  wallColor: number;
  accentColor: number;
  swatchCss: string;
}

export interface PlayerSaveData {
  unlockedLevel: number;
  currentLevel: number;
  coins: number;
  streak: number;
  ownedSkins: string[];
  equippedSkin: string;
  ownedThemes: string[];
  equippedTheme: string;
  lastLoginDate: string;
}
