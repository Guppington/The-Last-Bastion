// Core game types and interfaces

export interface Position {
  x: number;
  y: number;
}

export interface GridCell {
  x: number;
  y: number;
  type: CellType;
  structure?: DefenseStructure;
  enemy?: Enemy;
  isPath?: boolean;
  pathDistance?: number;
}

export enum CellType {
  EMPTY = 'empty',
  STRUCTURE = 'structure',
  PATH = 'path',
  BASE = 'base',
  SPAWN = 'spawn'
}

export interface DefenseStructure {
  id: string;
  type: DefenseType;
  position: Position;
  health: number;
  maxHealth: number;
  damage: number;
  range: number;
  attackSpeed: number;
  cost: number;
  level: number;
  lastAttack: number;
  target?: Enemy;
  upgrades: StructureUpgrade[];
}

export enum DefenseType {
  TURRET = 'turret',
  CANNON = 'cannon',
  LASER = 'laser',
  MISSILE = 'missile',
  WALL = 'wall',
  SHIELD = 'shield',
  TRAP = 'trap',
  SLOW = 'slow'
}

export interface StructureUpgrade {
  id: string;
  name: string;
  description: string;
  cost: number;
  effect: UpgradeEffect;
  applied: boolean;
}

export interface UpgradeEffect {
  damage?: number;
  range?: number;
  attackSpeed?: number;
  health?: number;
  special?: string;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  position: Position;
  targetPosition: Position;
  health: number;
  maxHealth: number;
  speed: number;
  damage: number;
  reward: number;
  path: Position[];
  pathIndex: number;
  lastMove: number;
  effects: EnemyEffect[];
  behavior: EnemyBehavior;
}

export enum EnemyType {
  GRUNT = 'grunt',
  HEAVY = 'heavy',
  FAST = 'fast',
  FLYING = 'flying',
  BOSS = 'boss',
  SWARM = 'swarm',
  TANK = 'tank',
  STEALTH = 'stealth'
}

export interface EnemyBehavior {
  priority: TargetPriority;
  canFly: boolean;
  canBurrow: boolean;
  isStealthy: boolean;
  groupBehavior?: GroupBehavior;
}

export enum TargetPriority {
  CLOSEST_TO_BASE = 'closest_to_base',
  WEAKEST_DEFENSE = 'weakest_defense',
  STRONGEST_DEFENSE = 'strongest_defense',
  RANDOM = 'random'
}

export enum GroupBehavior {
  SWARM = 'swarm',
  FORMATION = 'formation',
  INDEPENDENT = 'independent'
}

export interface EnemyEffect {
  type: EffectType;
  duration: number;
  strength: number;
  source: string;
}

export enum EffectType {
  SLOW = 'slow',
  POISON = 'poison',
  BURN = 'burn',
  FREEZE = 'freeze',
  STUN = 'stun',
  ARMOR_BREAK = 'armor_break'
}

export interface Wave {
  number: number;
  enemies: EnemySpawn[];
  duration: number;
  spawnDelay: number;
  difficulty: number;
  rewards: WaveReward;
  completed: boolean;
}

export interface EnemySpawn {
  type: EnemyType;
  count: number;
  spawnDelay: number;
  spawnPosition: Position;
}

export interface WaveReward {
  money: number;
  cards: Card[];
  upgrades: StructureUpgrade[];
}

export interface Card {
  id: string;
  name: string;
  description: string;
  type: CardType;
  cost: number;
  rarity: CardRarity;
  effect: CardEffect;
  uses?: number;
  maxUses?: number;
}

export enum CardType {
  INSTANT = 'instant',
  PASSIVE = 'passive',
  STRUCTURE = 'structure',
  UPGRADE = 'upgrade',
  ABILITY = 'ability'
}

export enum CardRarity {
  COMMON = 'common',
  UNCOMMON = 'uncommon',
  RARE = 'rare',
  EPIC = 'epic',
  LEGENDARY = 'legendary'
}

export interface CardEffect {
  type: string;
  value: number;
  duration?: number;
  target?: string;
  area?: number;
}

export interface GameState {
  grid: GridCell[][];
  structures: Map<string, DefenseStructure>;
  enemies: Map<string, Enemy>;
  wave: Wave;
  money: number;
  health: number;
  maxHealth: number;
  score: number;
  cards: Card[];
  selectedCard?: Card;
  selectedStructure?: DefenseStructure;
  gamePhase: GamePhase;
  timeUntilNextWave: number;
  difficulty: number;
  lore: LoreState;
}

export enum GamePhase {
  PREPARATION = 'preparation',
  WAVE_ACTIVE = 'wave_active',
  WAVE_COMPLETE = 'wave_complete',
  GAME_OVER = 'game_over',
  VICTORY = 'victory'
}

export interface LoreState {
  currentChapter: number;
  unlockedEntries: string[];
  totalEntries: number;
}

export interface GameConfig {
  gridWidth: number;
  gridHeight: number;
  cellSize: number;
  initialMoney: number;
  initialHealth: number;
  wavePreparationTime: number;
  autoRepairRate: number;
  difficultyScaling: number;
}

export interface PathfindingNode {
  position: Position;
  gCost: number;
  hCost: number;
  fCost: number;
  parent?: PathfindingNode;
  walkable: boolean;
}

export interface GameEvent {
  type: string;
  data: any;
  timestamp: number;
}

export interface SaveData {
  gameState: GameState;
  timestamp: number;
  version: string;
  playerId: string;
}