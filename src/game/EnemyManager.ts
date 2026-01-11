import { Enemy, EnemyType, EnemyBehavior, TargetPriority, GroupBehavior, Position, GameState, DefenseStructure, EnemyEffect, EffectType, CellType } from '../types/game';
import { PathfindingSystem } from './PathfindingSystem';

export class EnemyManager {
  private pathfinding: PathfindingSystem;
  private enemyTemplates: Map<EnemyType, Partial<Enemy>>;

  constructor(pathfinding: PathfindingSystem) {
    this.pathfinding = pathfinding;
    this.enemyTemplates = this.initializeEnemyTemplates();
  }

  private initializeEnemyTemplates(): Map<EnemyType, Partial<Enemy>> {
    const templates = new Map<EnemyType, Partial<Enemy>>();

    templates.set(EnemyType.GRUNT, {
      type: EnemyType.GRUNT,
      health: 50,
      maxHealth: 50,
      speed: 1.0,
      damage: 10,
      reward: 10,
      behavior: {
        priority: TargetPriority.CLOSEST_TO_BASE,
        canFly: false,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.INDEPENDENT
      }
    });

    templates.set(EnemyType.HEAVY, {
      type: EnemyType.HEAVY,
      health: 150,
      maxHealth: 150,
      speed: 0.5,
      damage: 25,
      reward: 25,
      behavior: {
        priority: TargetPriority.STRONGEST_DEFENSE,
        canFly: false,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.FORMATION
      }
    });

    templates.set(EnemyType.FAST, {
      type: EnemyType.FAST,
      health: 25,
      maxHealth: 25,
      speed: 2.0,
      damage: 5,
      reward: 15,
      behavior: {
        priority: TargetPriority.CLOSEST_TO_BASE,
        canFly: false,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.SWARM
      }
    });

    templates.set(EnemyType.FLYING, {
      type: EnemyType.FLYING,
      health: 40,
      maxHealth: 40,
      speed: 1.5,
      damage: 8,
      reward: 20,
      behavior: {
        priority: TargetPriority.WEAKEST_DEFENSE,
        canFly: true,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.INDEPENDENT
      }
    });

    templates.set(EnemyType.TANK, {
      type: EnemyType.TANK,
      health: 300,
      maxHealth: 300,
      speed: 0.3,
      damage: 40,
      reward: 50,
      behavior: {
        priority: TargetPriority.STRONGEST_DEFENSE,
        canFly: false,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.FORMATION
      }
    });

    templates.set(EnemyType.STEALTH, {
      type: EnemyType.STEALTH,
      health: 30,
      maxHealth: 30,
      speed: 1.2,
      damage: 15,
      reward: 30,
      behavior: {
        priority: TargetPriority.WEAKEST_DEFENSE,
        canFly: false,
        canBurrow: false,
        isStealthy: true,
        groupBehavior: GroupBehavior.INDEPENDENT
      }
    });

    templates.set(EnemyType.SWARM, {
      type: EnemyType.SWARM,
      health: 15,
      maxHealth: 15,
      speed: 1.8,
      damage: 3,
      reward: 5,
      behavior: {
        priority: TargetPriority.RANDOM,
        canFly: false,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.SWARM
      }
    });

    templates.set(EnemyType.BOSS, {
      type: EnemyType.BOSS,
      health: 1000,
      maxHealth: 1000,
      speed: 0.8,
      damage: 100,
      reward: 200,
      behavior: {
        priority: TargetPriority.STRONGEST_DEFENSE,
        canFly: false,
        canBurrow: false,
        isStealthy: false,
        groupBehavior: GroupBehavior.FORMATION
      }
    });

    return templates;
  }

  public createEnemy(type: EnemyType, position: Position, waveNumber: number, difficulty: number): Enemy {
    const template = this.enemyTemplates.get(type);
    if (!template) {
      throw new Error(`Unknown enemy type: ${type}`);
    }

    // Scale stats based on wave and difficulty
    const healthMultiplier = 1 + (waveNumber - 1) * 0.2 + difficulty * 0.1;
    const damageMultiplier = 1 + (waveNumber - 1) * 0.15 + difficulty * 0.05;
    const rewardMultiplier = 1 + (waveNumber - 1) * 0.1;

    const enemy: Enemy = {
      id: this.generateEnemyId(),
      type,
      position: { ...position },
      targetPosition: { ...position },
      health: Math.floor((template.health || 50) * healthMultiplier),
      maxHealth: Math.floor((template.maxHealth || 50) * healthMultiplier),
      speed: template.speed || 1.0,
      damage: Math.floor((template.damage || 10) * damageMultiplier),
      reward: Math.floor((template.reward || 10) * rewardMultiplier),
      path: [],
      pathIndex: 0,
      lastMove: 0,
      effects: [],
      behavior: { ...template.behavior! }
    };

    return enemy;
  }

  public update(deltaTime: number, gameState: GameState): void {
    const enemies = Array.from(gameState.enemies.values());

    // Update each enemy
    enemies.forEach(enemy => {
      this.updateEnemy(enemy, deltaTime, gameState);
    });

    // Handle group behaviors
    this.updateGroupBehaviors(enemies, gameState);

    // Remove dead enemies
    this.removeDeadEnemies(gameState);
  }

  private updateEnemy(enemy: Enemy, deltaTime: number, gameState: GameState): void {
    // Update effects
    this.updateEnemyEffects(enemy, deltaTime);

    // Skip movement if stunned or frozen
    if (this.hasEffect(enemy, EffectType.STUN) || this.hasEffect(enemy, EffectType.FREEZE)) {
      return;
    }

    // Calculate movement speed with effects
    let effectiveSpeed = enemy.speed;
    if (this.hasEffect(enemy, EffectType.SLOW)) {
      const slowEffect = enemy.effects.find(e => e.type === EffectType.SLOW);
      effectiveSpeed *= (1 - slowEffect!.strength);
    }

    // Update pathfinding if needed
    if (enemy.path.length === 0 || this.shouldRecalculatePath(enemy, gameState)) {
      this.calculateEnemyPath(enemy, gameState);
    }

    // Move enemy along path
    this.moveEnemyAlongPath(enemy, deltaTime, effectiveSpeed, gameState);

    // Check for combat
    this.checkEnemyCombat(enemy, gameState);
  }

  private updateEnemyEffects(enemy: Enemy, deltaTime: number): void {
    enemy.effects = enemy.effects.filter(effect => {
      effect.duration -= deltaTime / 1000;

      // Apply damage over time effects
      if (effect.type === EffectType.POISON || effect.type === EffectType.BURN) {
        const damage = effect.strength * (deltaTime / 1000);
        enemy.health -= damage;
      }

      return effect.duration > 0;
    });
  }

  private hasEffect(enemy: Enemy, effectType: EffectType): boolean {
    return enemy.effects.some(effect => effect.type === effectType);
  }

  private shouldRecalculatePath(enemy: Enemy, gameState: GameState): boolean {
    // Recalculate if path is blocked or if using dynamic targeting
    if (enemy.path.length === 0) return true;

    // Check if current path is still valid
    const nextPosition = enemy.path[enemy.pathIndex];
    if (nextPosition) {
      const cell = gameState.grid[nextPosition.y]?.[nextPosition.x];
      if (cell?.structure && !enemy.behavior.canFly) {
        return true;
      }
    }

    // Recalculate periodically for dynamic behaviors
    return Math.random() < 0.01; // 1% chance per frame
  }

  private calculateEnemyPath(enemy: Enemy, gameState: GameState): void {
    let targetPosition: Position;

    switch (enemy.behavior.priority) {
      case TargetPriority.CLOSEST_TO_BASE:
        targetPosition = this.findClosestBase(enemy.position, gameState);
        break;
      case TargetPriority.WEAKEST_DEFENSE:
        targetPosition = this.findWeakestDefense(enemy.position, gameState) || this.findClosestBase(enemy.position, gameState);
        break;
      case TargetPriority.STRONGEST_DEFENSE:
        targetPosition = this.findStrongestDefense(enemy.position, gameState) || this.findClosestBase(enemy.position, gameState);
        break;
      case TargetPriority.RANDOM:
        targetPosition = this.findRandomTarget(enemy.position, gameState);
        break;
      default:
        targetPosition = this.findClosestBase(enemy.position, gameState);
    }

    enemy.path = this.pathfinding.findPath(
      gameState.grid,
      enemy.position,
      targetPosition,
      enemy.behavior.canFly
    );
    enemy.pathIndex = 0;
  }

  private moveEnemyAlongPath(enemy: Enemy, deltaTime: number, speed: number, gameState: GameState): void {
    if (enemy.path.length === 0 || enemy.pathIndex >= enemy.path.length) {
      return;
    }

    const currentTime = performance.now();
    const moveInterval = 1000 / speed; // milliseconds per move

    if (currentTime - enemy.lastMove >= moveInterval) {
      const nextPosition = enemy.path[enemy.pathIndex];
      
      if (nextPosition) {
        // Check if position is still valid
        const cell = gameState.grid[nextPosition.y]?.[nextPosition.x];
        if (cell && (enemy.behavior.canFly || !cell.structure)) {
          enemy.position = { ...nextPosition };
          enemy.pathIndex++;
          enemy.lastMove = currentTime;
        } else {
          // Path is blocked, recalculate
          this.calculateEnemyPath(enemy, gameState);
        }
      }
    }
  }

  private checkEnemyCombat(enemy: Enemy, gameState: GameState): void {
    // Check if enemy reached a structure or base
    const cell = gameState.grid[enemy.position.y]?.[enemy.position.x];
    
    if (cell?.structure) {
      this.attackStructure(enemy, cell.structure, gameState);
    } else if (cell?.type === CellType.BASE) {
      this.attackBase(enemy, gameState);
    }
  }

  private attackStructure(enemy: Enemy, structure: DefenseStructure, gameState: GameState): void {
    structure.health -= enemy.damage;
    
    if (structure.health <= 0) {
      // Structure destroyed
      const cell = gameState.grid[enemy.position.y][enemy.position.x];
      cell.structure = undefined;
      cell.type = CellType.EMPTY;
      gameState.structures.delete(structure.id);
    }

    // Enemy takes damage from attacking (optional)
    enemy.health -= structure.damage * 0.1;
  }

  private attackBase(enemy: Enemy, gameState: GameState): void {
    gameState.health -= enemy.damage;
    enemy.health = 0; // Enemy dies after attacking base
  }

  private updateGroupBehaviors(enemies: Enemy[], gameState: GameState): void {
    const groupedEnemies = this.groupEnemiesByBehavior(enemies);

    groupedEnemies.forEach((group, behavior) => {
      switch (behavior) {
        case GroupBehavior.SWARM:
          this.updateSwarmBehavior(group, gameState);
          break;
        case GroupBehavior.FORMATION:
          this.updateFormationBehavior(group, gameState);
          break;
      }
    });
  }

  private groupEnemiesByBehavior(enemies: Enemy[]): Map<GroupBehavior, Enemy[]> {
    const groups = new Map<GroupBehavior, Enemy[]>();

    enemies.forEach(enemy => {
      const behavior = enemy.behavior.groupBehavior || GroupBehavior.INDEPENDENT;
      if (!groups.has(behavior)) {
        groups.set(behavior, []);
      }
      groups.get(behavior)!.push(enemy);
    });

    return groups;
  }

  private updateSwarmBehavior(swarmEnemies: Enemy[], gameState: GameState): void {
    if (swarmEnemies.length < 2) return;

    // Calculate swarm center
    const center = this.calculateGroupCenter(swarmEnemies);
    
    swarmEnemies.forEach(enemy => {
      // Add slight attraction to swarm center
      const distanceToCenter = this.calculateDistance(enemy.position, center);
      
      if (distanceToCenter > 3) {
        // Move towards center
        const direction = this.normalizeVector({
          x: center.x - enemy.position.x,
          y: center.y - enemy.position.y
        });
        
        enemy.targetPosition = {
          x: enemy.position.x + direction.x,
          y: enemy.position.y + direction.y
        };
      }
    });
  }

  private updateFormationBehavior(formationEnemies: Enemy[], gameState: GameState): void {
    if (formationEnemies.length < 2) return;

    // Sort by health (strongest leads)
    formationEnemies.sort((a, b) => b.health - a.health);
    
    const leader = formationEnemies[0];
    
    formationEnemies.slice(1).forEach((follower, index) => {
      // Follow behind the leader
      const offset = {
        x: Math.cos((index * Math.PI * 2) / (formationEnemies.length - 1)) * 2,
        y: Math.sin((index * Math.PI * 2) / (formationEnemies.length - 1)) * 2
      };
      
      follower.targetPosition = {
        x: leader.position.x + offset.x,
        y: leader.position.y + offset.y
      };
    });
  }

  private removeDeadEnemies(gameState: GameState): void {
    const deadEnemies: string[] = [];

    gameState.enemies.forEach((enemy, id) => {
      if (enemy.health <= 0) {
        deadEnemies.push(id);
        // Emit enemy defeated event
        // this.eventSystem.emit('enemy-defeated', { enemy });
      }
    });

    deadEnemies.forEach(id => {
      gameState.enemies.delete(id);
    });
  }

  private findClosestBase(position: Position, gameState: GameState): Position {
    let closestBase: Position = { x: 0, y: 0 };
    let closestDistance = Infinity;

    for (let y = 0; y < gameState.grid.length; y++) {
      for (let x = 0; x < gameState.grid[y].length; x++) {
        if (gameState.grid[y][x].type === CellType.BASE) {
          const distance = this.calculateDistance(position, { x, y });
          if (distance < closestDistance) {
            closestDistance = distance;
            closestBase = { x, y };
          }
        }
      }
    }

    return closestBase;
  }

  private findWeakestDefense(position: Position, gameState: GameState): Position | null {
    let weakestDefense: Position | null = null;
    let lowestHealth = Infinity;

    gameState.structures.forEach(structure => {
      const healthRatio = structure.health / structure.maxHealth;
      if (healthRatio < lowestHealth) {
        lowestHealth = healthRatio;
        weakestDefense = structure.position;
      }
    });

    return weakestDefense;
  }

  private findStrongestDefense(position: Position, gameState: GameState): Position | null {
    let strongestDefense: Position | null = null;
    let highestDamage = 0;

    gameState.structures.forEach(structure => {
      if (structure.damage > highestDamage) {
        highestDamage = structure.damage;
        strongestDefense = structure.position;
      }
    });

    return strongestDefense;
  }

  private findRandomTarget(position: Position, gameState: GameState): Position {
    const targets: Position[] = [];

    // Add all structures as potential targets
    gameState.structures.forEach(structure => {
      targets.push(structure.position);
    });

    // Add base positions
    for (let y = 0; y < gameState.grid.length; y++) {
      for (let x = 0; x < gameState.grid[y].length; x++) {
        if (gameState.grid[y][x].type === CellType.BASE) {
          targets.push({ x, y });
        }
      }
    }

    if (targets.length === 0) {
      return this.findClosestBase(position, gameState);
    }

    return targets[Math.floor(Math.random() * targets.length)];
  }

  private calculateDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private calculateGroupCenter(enemies: Enemy[]): Position {
    const sum = enemies.reduce(
      (acc, enemy) => ({
        x: acc.x + enemy.position.x,
        y: acc.y + enemy.position.y
      }),
      { x: 0, y: 0 }
    );

    return {
      x: sum.x / enemies.length,
      y: sum.y / enemies.length
    };
  }

  private normalizeVector(vector: Position): Position {
    const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    if (length === 0) return { x: 0, y: 0 };
    
    return {
      x: vector.x / length,
      y: vector.y / length
    };
  }

  private generateEnemyId(): string {
    return `enemy_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public render(ctx: CanvasRenderingContext2D, enemies: Map<string, Enemy>, config: any): void {
    enemies.forEach(enemy => {
      this.renderEnemy(ctx, enemy, config);
    });
  }

  private renderEnemy(ctx: CanvasRenderingContext2D, enemy: Enemy, config: any): void {
    const x = enemy.position.x * config.cellSize;
    const y = enemy.position.y * config.cellSize;
    const size = config.cellSize * 0.8;

    // Draw enemy based on type
    ctx.save();
    ctx.translate(x + config.cellSize / 2, y + config.cellSize / 2);

    switch (enemy.type) {
      case EnemyType.GRUNT:
        this.renderGrunt(ctx, size);
        break;
      case EnemyType.HEAVY:
        this.renderHeavy(ctx, size);
        break;
      case EnemyType.FAST:
        this.renderFast(ctx, size);
        break;
      case EnemyType.FLYING:
        this.renderFlying(ctx, size);
        break;
      case EnemyType.TANK:
        this.renderTank(ctx, size);
        break;
      case EnemyType.STEALTH:
        this.renderStealth(ctx, size);
        break;
      case EnemyType.SWARM:
        this.renderSwarm(ctx, size);
        break;
      case EnemyType.BOSS:
        this.renderBoss(ctx, size);
        break;
    }

    // Draw health bar
    this.renderHealthBar(ctx, enemy, size);

    // Draw effects
    this.renderEffects(ctx, enemy, size);

    ctx.restore();
  }

  private renderGrunt(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#ff4444';
    ctx.fillRect(-size/4, -size/4, size/2, size/2);
  }

  private renderHeavy(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#aa2222';
    ctx.fillRect(-size/3, -size/3, size*2/3, size*2/3);
  }

  private renderFast(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#ff6666';
    ctx.beginPath();
    ctx.arc(0, 0, size/4, 0, Math.PI * 2);
    ctx.fill();
  }

  private renderFlying(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#4444ff';
    ctx.beginPath();
    ctx.moveTo(0, -size/3);
    ctx.lineTo(-size/4, size/3);
    ctx.lineTo(size/4, size/3);
    ctx.closePath();
    ctx.fill();
  }

  private renderTank(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#444444';
    ctx.fillRect(-size/2, -size/2, size, size);
  }

  private renderStealth(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = 'rgba(100, 100, 100, 0.6)';
    ctx.fillRect(-size/4, -size/4, size/2, size/2);
  }

  private renderSwarm(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#ff8844';
    ctx.beginPath();
    ctx.arc(0, 0, size/6, 0, Math.PI * 2);
    ctx.fill();
  }

  private renderBoss(ctx: CanvasRenderingContext2D, size: number): void {
    ctx.fillStyle = '#880000';
    ctx.fillRect(-size/2, -size/2, size, size);
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(-size/2, -size/2, size, size);
  }

  private renderHealthBar(ctx: CanvasRenderingContext2D, enemy: Enemy, size: number): void {
    const barWidth = size;
    const barHeight = 4;
    const healthRatio = enemy.health / enemy.maxHealth;

    // Background
    ctx.fillStyle = '#333333';
    ctx.fillRect(-barWidth/2, -size/2 - 8, barWidth, barHeight);

    // Health
    ctx.fillStyle = healthRatio > 0.5 ? '#44ff44' : healthRatio > 0.25 ? '#ffff44' : '#ff4444';
    ctx.fillRect(-barWidth/2, -size/2 - 8, barWidth * healthRatio, barHeight);
  }

  private renderEffects(ctx: CanvasRenderingContext2D, enemy: Enemy, size: number): void {
    enemy.effects.forEach((effect, index) => {
      const x = -size/2 + (index * 8);
      const y = size/2 + 4;

      ctx.fillStyle = this.getEffectColor(effect.type);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  private getEffectColor(effectType: EffectType): string {
    switch (effectType) {
      case EffectType.SLOW: return '#4444ff';
      case EffectType.POISON: return '#44ff44';
      case EffectType.BURN: return '#ff4444';
      case EffectType.FREEZE: return '#44ffff';
      case EffectType.STUN: return '#ffff44';
      case EffectType.ARMOR_BREAK: return '#ff44ff';
      default: return '#ffffff';
    }
  }
}