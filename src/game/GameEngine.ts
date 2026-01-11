import { GameState, GameConfig, GamePhase, Position, GridCell, CellType, Enemy, DefenseStructure, Wave, Card } from '../types/game';
import { GridManager } from './GridManager';
import { EnemyManager } from './EnemyManager';
import { DefenseManager } from './DefenseManager';
import { WaveManager } from './WaveManager';
import { CardManager } from './CardManager';
import { PathfindingSystem } from './PathfindingSystem';
import { EventSystem } from './EventSystem';

export class GameEngine {
  private gameState: GameState;
  private config: GameConfig;
  private gridManager: GridManager;
  private enemyManager: EnemyManager;
  private defenseManager: DefenseManager;
  private waveManager: WaveManager;
  private cardManager: CardManager;
  private pathfinding: PathfindingSystem;
  private eventSystem: EventSystem;
  private lastUpdate: number = 0;
  private isRunning: boolean = false;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement, config: GameConfig) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.config = config;
    
    // Initialize game state
    this.gameState = this.initializeGameState();
    
    // Initialize managers
    this.gridManager = new GridManager(config);
    this.pathfinding = new PathfindingSystem(this.gridManager);
    this.enemyManager = new EnemyManager(this.pathfinding);
    this.defenseManager = new DefenseManager();
    this.waveManager = new WaveManager();
    this.cardManager = new CardManager();
    this.eventSystem = new EventSystem();
    
    // Set up manager dependencies
    this.waveManager.setEnemyManager(this.enemyManager);
    
    // Set up canvas
    this.setupCanvas();
    
    // Initialize grid
    this.gameState.grid = this.gridManager.initializeGrid();
    
    // Generate the first wave after managers are initialized
    this.gameState.wave = this.waveManager.generateWave(1, 1);
    
    // Set up event listeners
    this.setupEventListeners();
  }

  private initializeGameState(): GameState {
    // Create a basic initial wave structure
    const initialWave: Wave = {
      number: 1,
      enemies: [],
      duration: 30000,
      spawnDelay: 2000,
      difficulty: 1,
      rewards: {
        money: 50,
        cards: [],
        upgrades: []
      },
      completed: false
    };

    return {
      grid: [],
      structures: new Map(),
      enemies: new Map(),
      wave: initialWave,
      money: this.config.initialMoney,
      health: this.config.initialHealth,
      maxHealth: this.config.initialHealth,
      score: 0,
      cards: [],
      gamePhase: GamePhase.PREPARATION,
      timeUntilNextWave: this.config.wavePreparationTime,
      difficulty: 1,
      lore: {
        currentChapter: 1,
        unlockedEntries: ['intro'],
        totalEntries: 50
      }
    };
  }

  private setupCanvas(): void {
    const resizeCanvas = () => {
      const container = this.canvas.parentElement!;
      this.canvas.width = container.clientWidth;
      this.canvas.height = container.clientHeight;
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
  }

  private setupEventListeners(): void {
    this.canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    this.canvas.addEventListener('mousemove', this.handleCanvasMouseMove.bind(this));
    
    // Subscribe to game events
    this.eventSystem.subscribe('enemy-defeated', this.handleEnemyDefeated.bind(this));
    this.eventSystem.subscribe('structure-damaged', this.handleStructureDamaged.bind(this));
    this.eventSystem.subscribe('base-damaged', this.handleBaseDamaged.bind(this));
    this.eventSystem.subscribe('wave-complete', this.handleWaveComplete.bind(this));
    this.eventSystem.subscribe('card-played', this.handleCardPlayed.bind(this));
  }

  public start(): void {
    this.isRunning = true;
    this.lastUpdate = performance.now();
    this.gameLoop();
  }

  public stop(): void {
    this.isRunning = false;
  }

  private gameLoop(): void {
    if (!this.isRunning) return;

    const currentTime = performance.now();
    const deltaTime = currentTime - this.lastUpdate;
    this.lastUpdate = currentTime;

    this.update(deltaTime);
    this.render();

    requestAnimationFrame(() => this.gameLoop());
  }

  private update(deltaTime: number): void {
    switch (this.gameState.gamePhase) {
      case GamePhase.PREPARATION:
        this.updatePreparation(deltaTime);
        break;
      case GamePhase.WAVE_ACTIVE:
        this.updateWaveActive(deltaTime);
        break;
      case GamePhase.WAVE_COMPLETE:
        this.updateWaveComplete(deltaTime);
        break;
    }

    // Update auto-repair
    this.updateAutoRepair(deltaTime);
    
    // Update UI
    this.updateUI();
  }

  private updatePreparation(deltaTime: number): void {
    this.gameState.timeUntilNextWave -= deltaTime / 1000;
    
    if (this.gameState.timeUntilNextWave <= 0) {
      this.startWave();
    }
  }

  private updateWaveActive(deltaTime: number): void {
    // Update enemies
    this.enemyManager.update(deltaTime, this.gameState);
    
    // Update defenses
    this.defenseManager.update(deltaTime, this.gameState);
    
    // Check if wave is complete
    if (this.gameState.enemies.size === 0 && this.waveManager.isWaveComplete(this.gameState.wave)) {
      this.completeWave();
    }
  }

  private updateWaveComplete(deltaTime: number): void {
    // Handle post-wave logic
    setTimeout(() => {
      this.prepareNextWave();
    }, 2000);
  }

  private updateAutoRepair(deltaTime: number): void {
    const repairAmount = this.config.autoRepairRate * (deltaTime / 1000);
    
    this.gameState.structures.forEach(structure => {
      if (structure.health < structure.maxHealth) {
        structure.health = Math.min(
          structure.maxHealth,
          structure.health + repairAmount
        );
      }
    });
  }

  private startWave(): void {
    this.gameState.gamePhase = GamePhase.WAVE_ACTIVE;
    this.waveManager.startWave(this.gameState.wave, this.gameState);
    this.eventSystem.emit('wave-started', { wave: this.gameState.wave });
  }

  private completeWave(): void {
    this.gameState.gamePhase = GamePhase.WAVE_COMPLETE;
    this.gameState.money += this.gameState.wave.rewards.money;
    this.gameState.score += this.calculateWaveScore();
    
    // Add reward cards to player's hand
    this.gameState.cards.push(...this.gameState.wave.rewards.cards);
    
    this.eventSystem.emit('wave-completed', { 
      wave: this.gameState.wave,
      rewards: this.gameState.wave.rewards
    });
  }

  private prepareNextWave(): void {
    this.gameState.wave = this.waveManager.generateWave(
      this.gameState.wave.number + 1,
      this.gameState.difficulty
    );
    this.gameState.timeUntilNextWave = this.config.wavePreparationTime;
    this.gameState.gamePhase = GamePhase.PREPARATION;
    this.gameState.difficulty += this.config.difficultyScaling;
  }

  private calculateWaveScore(): number {
    const baseScore = this.gameState.wave.number * 100;
    const difficultyBonus = Math.floor(this.gameState.difficulty * 50);
    const healthBonus = Math.floor((this.gameState.health / this.gameState.maxHealth) * 100);
    return baseScore + difficultyBonus + healthBonus;
  }

  private handleCanvasClick(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const gridPos = this.screenToGrid(x, y);
    
    if (this.gameState.selectedCard) {
      this.playCard(this.gameState.selectedCard, gridPos);
    } else {
      this.selectStructure(gridPos);
    }
  }

  private handleCanvasMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const gridPos = this.screenToGrid(x, y);
    // Update hover state for UI feedback
  }

  private screenToGrid(x: number, y: number): Position {
    return {
      x: Math.floor(x / this.config.cellSize),
      y: Math.floor(y / this.config.cellSize)
    };
  }

  private gridToScreen(gridPos: Position): Position {
    return {
      x: gridPos.x * this.config.cellSize,
      y: gridPos.y * this.config.cellSize
    };
  }

  private playCard(card: Card, position: Position): void {
    if (this.cardManager.canPlayCard(card, position, this.gameState)) {
      this.cardManager.playCard(card, position, this.gameState);
      this.gameState.selectedCard = undefined;
      this.eventSystem.emit('card-played', { card, position });
    }
  }


  private render(): void {
    // Clear canvas
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Render grid with highlighting if a card is selected
    const highlightValidPlacements = !!this.gameState.selectedCard;
    this.gridManager.render(this.ctx, this.gameState.grid, this.config, highlightValidPlacements);
    
    // Render structures
    this.defenseManager.render(this.ctx, this.gameState.structures, this.config);
    
    // Render enemies
    this.enemyManager.render(this.ctx, this.gameState.enemies, this.config);
    
    // Render effects and projectiles
    this.renderEffects();
    
    // Render UI overlays
    this.renderUIOverlays();
  }

  private renderEffects(): void {
    // Render projectiles, explosions, etc.
  }

  private renderUIOverlays(): void {
    // Render selection indicators, range indicators, etc.
    if (this.gameState.selectedStructure) {
      this.renderStructureRange(this.gameState.selectedStructure);
    }
  }

  private renderStructureRange(structure: DefenseStructure): void {
    const screenPos = this.gridToScreen(structure.position);
    const rangeRadius = structure.range * this.config.cellSize;
    
    this.ctx.strokeStyle = 'rgba(255, 107, 53, 0.5)';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(
      screenPos.x + this.config.cellSize / 2,
      screenPos.y + this.config.cellSize / 2,
      rangeRadius,
      0,
      Math.PI * 2
    );
    this.ctx.stroke();
  }

  private updateUI(): void {
    // Update HTML UI elements
    document.getElementById('money')!.textContent = this.gameState.money.toString();
    document.getElementById('health')!.textContent = this.gameState.health.toString();
    document.getElementById('wave')!.textContent = this.gameState.wave.number.toString();
    
    const timerElement = document.getElementById('timer')!;
    if (this.gameState.gamePhase === GamePhase.PREPARATION) {
      timerElement.textContent = `${Math.ceil(this.gameState.timeUntilNextWave)}s`;
    } else {
      timerElement.textContent = 'ACTIVE';
    }
  }

  // Event handlers
  private handleEnemyDefeated(data: { enemy: Enemy }): void {
    this.gameState.money += data.enemy.reward;
    this.gameState.score += data.enemy.reward * 10;
  }

  private handleStructureDamaged(data: { structure: DefenseStructure, damage: number }): void {
    // Handle structure damage
  }

  private handleBaseDamaged(data: { damage: number }): void {
    this.gameState.health -= data.damage;
    if (this.gameState.health <= 0) {
      this.gameState.gamePhase = GamePhase.GAME_OVER;
      this.eventSystem.emit('game-over', { finalScore: this.gameState.score });
    }
  }

  private handleWaveComplete(data: { wave: Wave }): void {
    // Handle wave completion
  }

  private handleCardPlayed(data: { card: Card, position: Position }): void {
    // Remove card from hand if it's single-use
    if (data.card.maxUses && data.card.uses! >= data.card.maxUses) {
      const index = this.gameState.cards.indexOf(data.card);
      if (index > -1) {
        this.gameState.cards.splice(index, 1);
      }
    }
  }

  // Public methods for external interaction
  public selectCard(card: Card): void {
    this.gameState.selectedCard = card;
  }

  public getGameState(): GameState {
    return { ...this.gameState };
  }

  public placeDefense(defenseType: string, position: Position, cost: number): boolean {
    // Check if we can place the defense
    if (!this.gridManager.canPlaceStructure(this.gameState.grid, position)) {
      return false;
    }

    // Check if player has enough money
    if (this.gameState.money < cost) {
      return false;
    }

    // Create the defense structure
    const defenseTypeEnum = defenseType as any; // Convert string to DefenseType enum
    const structure = this.defenseManager.createDefenseStructure(defenseTypeEnum, position);
    if (!structure) {
      return false;
    }

    // Place the structure
    if (this.gridManager.placeStructure(this.gameState.grid, position, structure)) {
      this.gameState.structures.set(structure.id, structure);
      this.gameState.money -= cost;
      return true;
    }

    return false;
  }

  public startNextWave(): void {
    if (this.gameState.gamePhase === GamePhase.PREPARATION) {
      this.gameState.timeUntilNextWave = 0;
    }
  }

  public selectStructure(position: Position): DefenseStructure | null {
    const cell = this.gameState.grid[position.y]?.[position.x];
    if (cell?.structure) {
      this.gameState.selectedStructure = cell.structure;
      return cell.structure;
    }
    this.gameState.selectedStructure = undefined;
    return null;
  }

  public saveGame(): void {
    // Save game state to database
    this.eventSystem.emit('save-game', { gameState: this.gameState });
  }
}