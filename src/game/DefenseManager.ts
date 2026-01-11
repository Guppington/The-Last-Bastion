import { DefenseStructure, DefenseType, Position, GameState, Enemy, StructureUpgrade, UpgradeEffect, GameConfig, EffectType } from '../types/game';

export class DefenseManager {
  private defenseTemplates: Map<DefenseType, Partial<DefenseStructure>>;
  private projectiles: Projectile[] = [];

  constructor() {
    this.defenseTemplates = this.initializeDefenseTemplates();
  }

  private initializeDefenseTemplates(): Map<DefenseType, Partial<DefenseStructure>> {
    const templates = new Map<DefenseType, Partial<DefenseStructure>>();

    templates.set(DefenseType.TURRET, {
      type: DefenseType.TURRET,
      health: 100,
      maxHealth: 100,
      damage: 25,
      range: 3,
      attackSpeed: 1.0, // attacks per second
      cost: 50,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.CANNON, {
      type: DefenseType.CANNON,
      health: 150,
      maxHealth: 150,
      damage: 60,
      range: 4,
      attackSpeed: 0.5,
      cost: 100,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.LASER, {
      type: DefenseType.LASER,
      health: 80,
      maxHealth: 80,
      damage: 15,
      range: 5,
      attackSpeed: 3.0,
      cost: 75,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.MISSILE, {
      type: DefenseType.MISSILE,
      health: 120,
      maxHealth: 120,
      damage: 100,
      range: 6,
      attackSpeed: 0.3,
      cost: 150,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.WALL, {
      type: DefenseType.WALL,
      health: 300,
      maxHealth: 300,
      damage: 0,
      range: 0,
      attackSpeed: 0,
      cost: 25,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.SHIELD, {
      type: DefenseType.SHIELD,
      health: 200,
      maxHealth: 200,
      damage: 0,
      range: 2,
      attackSpeed: 0,
      cost: 80,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.TRAP, {
      type: DefenseType.TRAP,
      health: 50,
      maxHealth: 50,
      damage: 80,
      range: 1,
      attackSpeed: 0,
      cost: 40,
      level: 1,
      upgrades: []
    });

    templates.set(DefenseType.SLOW, {
      type: DefenseType.SLOW,
      health: 90,
      maxHealth: 90,
      damage: 5,
      range: 3,
      attackSpeed: 2.0,
      cost: 60,
      level: 1,
      upgrades: []
    });

    return templates;
  }

  public createDefenseStructure(type: DefenseType, position: Position): DefenseStructure {
    const template = this.defenseTemplates.get(type);
    if (!template) {
      throw new Error(`Unknown defense type: ${type}`);
    }

    const structure: DefenseStructure = {
      id: this.generateStructureId(),
      type,
      position: { ...position },
      health: template.health || 100,
      maxHealth: template.maxHealth || 100,
      damage: template.damage || 25,
      range: template.range || 3,
      attackSpeed: template.attackSpeed || 1.0,
      cost: template.cost || 50,
      level: 1,
      lastAttack: 0,
      upgrades: []
    };

    return structure;
  }

  public update(deltaTime: number, gameState: GameState): void {
    // Update all structures
    gameState.structures.forEach(structure => {
      this.updateStructure(structure, deltaTime, gameState);
    });

    // Update projectiles
    this.updateProjectiles(deltaTime, gameState);
  }

  private updateStructure(structure: DefenseStructure, deltaTime: number, gameState: GameState): void {
    if (structure.damage === 0) {
      // Non-combat structures (walls, shields)
      this.updateNonCombatStructure(structure, deltaTime, gameState);
      return;
    }

    // Find target
    const target = this.findTarget(structure, gameState);
    structure.target = target;

    if (target && this.canAttack(structure)) {
      this.attackTarget(structure, target, gameState);
      structure.lastAttack = performance.now();
    }
  }

  private updateNonCombatStructure(structure: DefenseStructure, deltaTime: number, gameState: GameState): void {
    switch (structure.type) {
      case DefenseType.SHIELD:
        this.updateShield(structure, deltaTime, gameState);
        break;
      case DefenseType.TRAP:
        this.updateTrap(structure, deltaTime, gameState);
        break;
      case DefenseType.SLOW:
        this.updateSlowTower(structure, deltaTime, gameState);
        break;
    }
  }

  private updateShield(structure: DefenseStructure, deltaTime: number, gameState: GameState): void {
    // Shield provides protection to nearby structures
    const nearbyStructures = this.findNearbyStructures(structure, gameState);
    
    nearbyStructures.forEach(nearby => {
      // Reduce incoming damage by 25%
      // This would be implemented in the damage calculation
    });
  }

  private updateTrap(structure: DefenseStructure, deltaTime: number, gameState: GameState): void {
    // Check if enemy stepped on trap
    const cell = gameState.grid[structure.position.y][structure.position.x];
    if (cell.enemy) {
      // Trigger trap
      cell.enemy.health -= structure.damage;
      structure.health = 0; // Trap is destroyed after use
    }
  }

  private updateSlowTower(structure: DefenseStructure, deltaTime: number, gameState: GameState): void {
    if (!this.canAttack(structure)) return;

    // Apply slow effect to enemies in range
    const enemiesInRange = this.findEnemiesInRange(structure, gameState);
    
    enemiesInRange.forEach(enemy => {
      // Add slow effect
      const existingSlowEffect = enemy.effects.find(e => e.type === 'slow');
      if (!existingSlowEffect) {
        enemy.effects.push({
          type: EffectType.SLOW,
          duration: 2.0,
          strength: 0.5,
          source: structure.id
        });
      }
    });

    structure.lastAttack = performance.now();
  }

  private findTarget(structure: DefenseStructure, gameState: GameState): Enemy | undefined {
    const enemiesInRange = this.findEnemiesInRange(structure, gameState);
    
    if (enemiesInRange.length === 0) {
      return undefined;
    }

    // Target selection strategy based on structure type
    switch (structure.type) {
      case DefenseType.TURRET:
        // Target closest enemy
        return this.findClosestEnemy(structure.position, enemiesInRange);
      
      case DefenseType.CANNON:
        // Target enemy with highest health
        return enemiesInRange.reduce((prev, current) => 
          current.health > prev.health ? current : prev
        );
      
      case DefenseType.LASER:
        // Target fastest enemy
        return enemiesInRange.reduce((prev, current) => 
          current.speed > prev.speed ? current : prev
        );
      
      case DefenseType.MISSILE:
        // Target enemy furthest along path
        return enemiesInRange.reduce((prev, current) => 
          current.pathIndex > prev.pathIndex ? current : prev
        );
      
      default:
        return this.findClosestEnemy(structure.position, enemiesInRange);
    }
  }

  private findEnemiesInRange(structure: DefenseStructure, gameState: GameState): Enemy[] {
    const enemiesInRange: Enemy[] = [];
    
    gameState.enemies.forEach(enemy => {
      const distance = this.calculateDistance(structure.position, enemy.position);
      if (distance <= structure.range) {
        enemiesInRange.push(enemy);
      }
    });

    return enemiesInRange;
  }

  private findClosestEnemy(position: Position, enemies: Enemy[]): Enemy {
    return enemies.reduce((closest, current) => {
      const closestDistance = this.calculateDistance(position, closest.position);
      const currentDistance = this.calculateDistance(position, current.position);
      return currentDistance < closestDistance ? current : closest;
    });
  }

  private findNearbyStructures(structure: DefenseStructure, gameState: GameState): DefenseStructure[] {
    const nearby: DefenseStructure[] = [];
    
    gameState.structures.forEach(other => {
      if (other.id !== structure.id) {
        const distance = this.calculateDistance(structure.position, other.position);
        if (distance <= structure.range) {
          nearby.push(other);
        }
      }
    });

    return nearby;
  }

  private canAttack(structure: DefenseStructure): boolean {
    const currentTime = performance.now();
    const attackInterval = 1000 / structure.attackSpeed; // milliseconds between attacks
    return currentTime - structure.lastAttack >= attackInterval;
  }

  private attackTarget(structure: DefenseStructure, target: Enemy, gameState: GameState): void {
    switch (structure.type) {
      case DefenseType.TURRET:
        this.createProjectile(structure, target, 'bullet');
        break;
      
      case DefenseType.CANNON:
        this.createProjectile(structure, target, 'cannonball');
        break;
      
      case DefenseType.LASER:
        this.createLaserBeam(structure, target);
        break;
      
      case DefenseType.MISSILE:
        this.createProjectile(structure, target, 'missile');
        break;
    }
  }

  private createProjectile(structure: DefenseStructure, target: Enemy, type: string): void {
    const projectile: Projectile = {
      id: this.generateProjectileId(),
      type,
      position: { ...structure.position },
      target: { ...target.position },
      damage: structure.damage,
      speed: this.getProjectileSpeed(type),
      sourceId: structure.id,
      targetId: target.id
    };

    this.projectiles.push(projectile);
  }

  private createLaserBeam(structure: DefenseStructure, target: Enemy): void {
    // Instant hit for laser
    target.health -= structure.damage;
    
    // Create visual effect
    const laserEffect: LaserEffect = {
      id: this.generateEffectId(),
      start: { ...structure.position },
      end: { ...target.position },
      duration: 200, // milliseconds
      startTime: performance.now()
    };

    // Add to visual effects (would be handled by renderer)
  }

  private updateProjectiles(deltaTime: number, gameState: GameState): void {
    this.projectiles = this.projectiles.filter(projectile => {
      return this.updateProjectile(projectile, deltaTime, gameState);
    });
  }

  private updateProjectile(projectile: Projectile, deltaTime: number, gameState: GameState): boolean {
    // Move projectile towards target
    const direction = this.normalizeVector({
      x: projectile.target.x - projectile.position.x,
      y: projectile.target.y - projectile.position.y
    });

    const moveDistance = projectile.speed * (deltaTime / 1000);
    projectile.position.x += direction.x * moveDistance;
    projectile.position.y += direction.y * moveDistance;

    // Check if projectile reached target
    const distanceToTarget = this.calculateDistance(projectile.position, projectile.target);
    
    if (distanceToTarget < 0.1) {
      // Hit target
      this.handleProjectileHit(projectile, gameState);
      return false; // Remove projectile
    }

    // Check if projectile is too far from target (missed)
    if (distanceToTarget > 10) {
      return false; // Remove projectile
    }

    return true; // Keep projectile
  }

  private handleProjectileHit(projectile: Projectile, gameState: GameState): void {
    const target = gameState.enemies.get(projectile.targetId);
    
    if (target) {
      target.health -= projectile.damage;
      
      // Special effects based on projectile type
      switch (projectile.type) {
        case 'cannonball':
          // Area damage
          this.applyAreaDamage(projectile.position, projectile.damage * 0.5, 1.5, gameState);
          break;
        
        case 'missile':
          // Large area damage
          this.applyAreaDamage(projectile.position, projectile.damage * 0.7, 2.0, gameState);
          break;
      }
    }
  }

  private applyAreaDamage(center: Position, damage: number, radius: number, gameState: GameState): void {
    gameState.enemies.forEach(enemy => {
      const distance = this.calculateDistance(center, enemy.position);
      if (distance <= radius) {
        const damageMultiplier = 1 - (distance / radius);
        enemy.health -= damage * damageMultiplier;
      }
    });
  }

  private getProjectileSpeed(type: string): number {
    switch (type) {
      case 'bullet': return 8.0;
      case 'cannonball': return 4.0;
      case 'missile': return 6.0;
      default: return 5.0;
    }
  }

  private calculateDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private normalizeVector(vector: Position): Position {
    const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    if (length === 0) return { x: 0, y: 0 };
    
    return {
      x: vector.x / length,
      y: vector.y / length
    };
  }

  private generateStructureId(): string {
    return `structure_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateProjectileId(): string {
    return `projectile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateEffectId(): string {
    return `effect_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public upgradeStructure(structure: DefenseStructure, upgrade: StructureUpgrade): boolean {
    if (upgrade.applied) {
      return false;
    }

    // Apply upgrade effects
    if (upgrade.effect.damage) {
      structure.damage += upgrade.effect.damage;
    }
    if (upgrade.effect.range) {
      structure.range += upgrade.effect.range;
    }
    if (upgrade.effect.attackSpeed) {
      structure.attackSpeed += upgrade.effect.attackSpeed;
    }
    if (upgrade.effect.health) {
      structure.maxHealth += upgrade.effect.health;
      structure.health += upgrade.effect.health;
    }

    upgrade.applied = true;
    structure.upgrades.push(upgrade);
    structure.level++;

    return true;
  }

  public getUpgradeCost(structure: DefenseStructure): number {
    return Math.floor(structure.cost * Math.pow(1.5, structure.level - 1));
  }

  public render(ctx: CanvasRenderingContext2D, structures: Map<string, DefenseStructure>, config: GameConfig): void {
    // Render structures
    structures.forEach(structure => {
      this.renderStructure(ctx, structure, config);
    });

    // Render projectiles
    this.projectiles.forEach(projectile => {
      this.renderProjectile(ctx, projectile, config);
    });
  }

  private renderStructure(ctx: CanvasRenderingContext2D, structure: DefenseStructure, config: GameConfig): void {
    const x = structure.position.x * config.cellSize;
    const y = structure.position.y * config.cellSize;
    const size = config.cellSize * 0.9;

    ctx.save();
    ctx.translate(x + config.cellSize / 2, y + config.cellSize / 2);

    // Render based on structure type
    switch (structure.type) {
      case DefenseType.TURRET:
        this.renderTurret(ctx, structure, size);
        break;
      case DefenseType.CANNON:
        this.renderCannon(ctx, structure, size);
        break;
      case DefenseType.LASER:
        this.renderLaser(ctx, structure, size);
        break;
      case DefenseType.MISSILE:
        this.renderMissile(ctx, structure, size);
        break;
      case DefenseType.WALL:
        this.renderWall(ctx, structure, size);
        break;
      case DefenseType.SHIELD:
        this.renderShield(ctx, structure, size);
        break;
      case DefenseType.TRAP:
        this.renderTrap(ctx, structure, size);
        break;
      case DefenseType.SLOW:
        this.renderSlowTower(ctx, structure, size);
        break;
    }

    // Render health bar
    this.renderStructureHealthBar(ctx, structure, size);

    // Render level indicator
    this.renderLevelIndicator(ctx, structure, size);

    ctx.restore();
  }

  private renderTurret(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    // Base
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(-size/3, -size/3, size*2/3, size*2/3);
    
    // Barrel
    ctx.fillStyle = '#666666';
    if (structure.target) {
      const angle = Math.atan2(
        structure.target.position.y - structure.position.y,
        structure.target.position.x - structure.position.x
      );
      ctx.rotate(angle);
    }
    ctx.fillRect(0, -size/8, size/2, size/4);
  }

  private renderCannon(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-size/2, -size/2, size, size);
    
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.arc(0, 0, size/4, 0, Math.PI * 2);
    ctx.fill();
  }

  private renderLaser(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.fillStyle = '#0066ff';
    ctx.fillRect(-size/3, -size/3, size*2/3, size*2/3);
    
    if (structure.target) {
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      const targetX = (structure.target.position.x - structure.position.x) * size;
      const targetY = (structure.target.position.y - structure.position.y) * size;
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
    }
  }

  private renderMissile(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.fillStyle = '#aa4444';
    ctx.fillRect(-size/2, -size/2, size, size);
    
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(-size/4, -size/4, size/2, size/2);
  }

  private renderWall(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-size/2, -size/2, size, size);
    
    // Add brick pattern
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    for (let i = -size/2; i < size/2; i += size/4) {
      ctx.beginPath();
      ctx.moveTo(i, -size/2);
      ctx.lineTo(i, size/2);
      ctx.stroke();
    }
  }

  private renderShield(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, size/2, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = 'rgba(0, 255, 255, 0.2)';
    ctx.fill();
  }

  private renderTrap(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.fillStyle = '#444444';
    ctx.fillRect(-size/4, -size/4, size/2, size/2);
    
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.setLineDash([2, 2]);
    ctx.strokeRect(-size/3, -size/3, size*2/3, size*2/3);
    ctx.setLineDash([]);
  }

  private renderSlowTower(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    ctx.fillStyle = '#6666ff';
    ctx.beginPath();
    ctx.arc(0, 0, size/3, 0, Math.PI * 2);
    ctx.fill();
    
    // Slow effect visualization
    ctx.strokeStyle = 'rgba(102, 102, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, size/2, 0, Math.PI * 2);
    ctx.stroke();
  }

  private renderStructureHealthBar(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    const barWidth = size;
    const barHeight = 4;
    const healthRatio = structure.health / structure.maxHealth;

    // Background
    ctx.fillStyle = '#333333';
    ctx.fillRect(-barWidth/2, -size/2 - 8, barWidth, barHeight);

    // Health
    ctx.fillStyle = healthRatio > 0.7 ? '#44ff44' : healthRatio > 0.3 ? '#ffff44' : '#ff4444';
    ctx.fillRect(-barWidth/2, -size/2 - 8, barWidth * healthRatio, barHeight);
  }

  private renderLevelIndicator(ctx: CanvasRenderingContext2D, structure: DefenseStructure, size: number): void {
    if (structure.level > 1) {
      ctx.fillStyle = '#ffff00';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(structure.level.toString(), 0, size/2 + 15);
    }
  }

  private renderProjectile(ctx: CanvasRenderingContext2D, projectile: Projectile, config: GameConfig): void {
    const x = projectile.position.x * config.cellSize + config.cellSize / 2;
    const y = projectile.position.y * config.cellSize + config.cellSize / 2;

    ctx.save();
    ctx.translate(x, y);

    switch (projectile.type) {
      case 'bullet':
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      
      case 'cannonball':
        ctx.fillStyle = '#444444';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      
      case 'missile':
        ctx.fillStyle = '#ff4444';
        ctx.fillRect(-3, -1, 6, 2);
        ctx.fillStyle = '#ffff00';
        ctx.fillRect(-5, -0.5, 2, 1);
        break;
    }

    ctx.restore();
  }
}

// Helper interfaces
interface Projectile {
  id: string;
  type: string;
  position: Position;
  target: Position;
  damage: number;
  speed: number;
  sourceId: string;
  targetId: string;
}

interface LaserEffect {
  id: string;
  start: Position;
  end: Position;
  duration: number;
  startTime: number;
}