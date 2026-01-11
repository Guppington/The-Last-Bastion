import { Wave, EnemySpawn, EnemyType, WaveReward, Card, StructureUpgrade, GameState, Position, CellType } from '../types/game';

export class WaveManager {
  private enemyManager: any = null;
  private currentWaveSpawns: EnemySpawn[] = [];
  private spawnTimer: number = 0;
  private currentSpawnIndex: number = 0;

  public setEnemyManager(enemyManager: any): void {
    this.enemyManager = enemyManager;
  }

  public generateWave(waveNumber: number, difficulty: number): Wave {
    const wave: Wave = {
      number: waveNumber,
      enemies: this.generateEnemySpawns(waveNumber, difficulty),
      duration: this.calculateWaveDuration(waveNumber),
      spawnDelay: this.calculateSpawnDelay(waveNumber),
      difficulty,
      rewards: this.generateWaveRewards(waveNumber, difficulty),
      completed: false
    };

    return wave;
  }

  private generateEnemySpawns(waveNumber: number, difficulty: number): EnemySpawn[] {
    const spawns: EnemySpawn[] = [];
    const baseEnemyCount = Math.floor(5 + waveNumber * 1.5 + difficulty * 2);
    
    // Early waves - mostly grunts
    if (waveNumber <= 3) {
      spawns.push({
        type: EnemyType.GRUNT,
        count: Math.floor(baseEnemyCount * 0.8),
        spawnDelay: 1000,
        spawnPosition: { x: 0, y: 0 } // Will be set to actual spawn point
      });
      
      spawns.push({
        type: EnemyType.FAST,
        count: Math.floor(baseEnemyCount * 0.2),
        spawnDelay: 1500,
        spawnPosition: { x: 0, y: 0 }
      });
    }
    // Mid waves - introduce variety
    else if (waveNumber <= 10) {
      spawns.push({
        type: EnemyType.GRUNT,
        count: Math.floor(baseEnemyCount * 0.4),
        spawnDelay: 800,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.FAST,
        count: Math.floor(baseEnemyCount * 0.3),
        spawnDelay: 1200,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.HEAVY,
        count: Math.floor(baseEnemyCount * 0.2),
        spawnDelay: 2000,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.FLYING,
        count: Math.floor(baseEnemyCount * 0.1),
        spawnDelay: 1800,
        spawnPosition: { x: 0, y: 0 }
      });
    }
    // Late waves - all enemy types
    else if (waveNumber <= 20) {
      spawns.push({
        type: EnemyType.GRUNT,
        count: Math.floor(baseEnemyCount * 0.25),
        spawnDelay: 600,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.FAST,
        count: Math.floor(baseEnemyCount * 0.2),
        spawnDelay: 800,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.HEAVY,
        count: Math.floor(baseEnemyCount * 0.2),
        spawnDelay: 1500,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.FLYING,
        count: Math.floor(baseEnemyCount * 0.15),
        spawnDelay: 1200,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.TANK,
        count: Math.floor(baseEnemyCount * 0.1),
        spawnDelay: 3000,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.STEALTH,
        count: Math.floor(baseEnemyCount * 0.1),
        spawnDelay: 2000,
        spawnPosition: { x: 0, y: 0 }
      });
    }
    // End game waves - chaos
    else {
      spawns.push({
        type: EnemyType.SWARM,
        count: Math.floor(baseEnemyCount * 0.3),
        spawnDelay: 300,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.TANK,
        count: Math.floor(baseEnemyCount * 0.2),
        spawnDelay: 2000,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.FLYING,
        count: Math.floor(baseEnemyCount * 0.2),
        spawnDelay: 1000,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.STEALTH,
        count: Math.floor(baseEnemyCount * 0.15),
        spawnDelay: 1500,
        spawnPosition: { x: 0, y: 0 }
      });
      
      spawns.push({
        type: EnemyType.HEAVY,
        count: Math.floor(baseEnemyCount * 0.15),
        spawnDelay: 1800,
        spawnPosition: { x: 0, y: 0 }
      });
      
      // Boss every 5 waves after wave 20
      if (waveNumber % 5 === 0) {
        spawns.push({
          type: EnemyType.BOSS,
          count: 1,
          spawnDelay: 5000,
          spawnPosition: { x: 0, y: 0 }
        });
      }
    }

    return spawns;
  }

  private calculateWaveDuration(waveNumber: number): number {
    // Base duration + scaling
    return 30000 + (waveNumber * 2000); // milliseconds
  }

  private calculateSpawnDelay(waveNumber: number): number {
    // Spawn delay decreases as waves progress
    return Math.max(500, 2000 - (waveNumber * 50));
  }

  private generateWaveRewards(waveNumber: number, difficulty: number): WaveReward {
    const baseMoney = 50 + (waveNumber * 10) + (difficulty * 5);
    
    return {
      money: Math.floor(baseMoney * (1 + Math.random() * 0.2)), // ±20% variation
      cards: this.generateRewardCards(waveNumber, difficulty),
      upgrades: this.generateRewardUpgrades(waveNumber, difficulty)
    };
  }

  private generateRewardCards(waveNumber: number, difficulty: number): Card[] {
    const cards: Card[] = [];
    const cardCount = Math.min(3, Math.floor(1 + waveNumber / 5));
    
    for (let i = 0; i < cardCount; i++) {
      cards.push(this.generateRandomCard(waveNumber, difficulty));
    }
    
    return cards;
  }

  private generateRandomCard(waveNumber: number, difficulty: number): Card {
    const cardTypes = ['instant', 'passive', 'structure', 'upgrade', 'ability'];
    const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
    
    // Higher waves have better chance for rare cards
    const rarityWeights = this.calculateRarityWeights(waveNumber);
    const selectedRarity = this.weightedRandomSelect(rarities, rarityWeights);
    
    const cardId = `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    return {
      id: cardId,
      name: this.generateCardName(selectedRarity),
      description: this.generateCardDescription(selectedRarity),
      type: cardTypes[Math.floor(Math.random() * cardTypes.length)] as any,
      cost: this.calculateCardCost(selectedRarity),
      rarity: selectedRarity as any,
      effect: this.generateCardEffect(selectedRarity),
      uses: 1,
      maxUses: 1
    };
  }

  private calculateRarityWeights(waveNumber: number): number[] {
    // [common, uncommon, rare, epic, legendary]
    const baseWeights = [50, 30, 15, 4, 1];
    
    // Adjust weights based on wave number
    const waveBonus = Math.min(waveNumber, 20) / 20;
    
    return [
      Math.max(10, baseWeights[0] - waveBonus * 20), // Common decreases
      baseWeights[1] + waveBonus * 5,                // Uncommon increases slightly
      baseWeights[2] + waveBonus * 10,               // Rare increases
      baseWeights[3] + waveBonus * 3,                // Epic increases
      baseWeights[4] + waveBonus * 2                 // Legendary increases
    ];
  }

  private weightedRandomSelect(items: string[], weights: number[]): string {
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let random = Math.random() * totalWeight;
    
    for (let i = 0; i < items.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        return items[i];
      }
    }
    
    return items[0]; // Fallback
  }

  private generateCardName(rarity: string): string {
    const prefixes = {
      common: ['Basic', 'Simple', 'Standard'],
      uncommon: ['Enhanced', 'Improved', 'Advanced'],
      rare: ['Superior', 'Elite', 'Refined'],
      epic: ['Masterwork', 'Legendary', 'Mythic'],
      legendary: ['Divine', 'Transcendent', 'Ultimate']
    };
    
    const suffixes = ['Strike', 'Shield', 'Boost', 'Blast', 'Ward', 'Surge', 'Storm', 'Fury'];
    
    const prefix = prefixes[rarity as keyof typeof prefixes][Math.floor(Math.random() * 3)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    return `${prefix} ${suffix}`;
  }

  private generateCardDescription(rarity: string): string {
    const descriptions = {
      common: 'A basic tactical card with modest effects.',
      uncommon: 'An improved tactical card with enhanced capabilities.',
      rare: 'A powerful tactical card with significant impact.',
      epic: 'An exceptional tactical card with devastating effects.',
      legendary: 'A legendary tactical card that can change the tide of battle.'
    };
    
    return descriptions[rarity as keyof typeof descriptions];
  }

  private calculateCardCost(rarity: string): number {
    const baseCosts = {
      common: 25,
      uncommon: 50,
      rare: 100,
      epic: 200,
      legendary: 400
    };
    
    return baseCosts[rarity as keyof typeof baseCosts];
  }

  private generateCardEffect(rarity: string): any {
    const effectStrength = {
      common: 1,
      uncommon: 1.5,
      rare: 2,
      epic: 3,
      legendary: 5
    };
    
    const strength = effectStrength[rarity as keyof typeof effectStrength];
    
    return {
      type: 'damage_boost',
      value: Math.floor(25 * strength),
      duration: 10000, // 10 seconds
      target: 'all_structures',
      area: 0
    };
  }

  private generateRewardUpgrades(waveNumber: number, difficulty: number): StructureUpgrade[] {
    const upgrades: StructureUpgrade[] = [];
    
    // Chance for upgrade increases with wave number
    const upgradeChance = Math.min(0.8, 0.1 + (waveNumber * 0.03));
    
    if (Math.random() < upgradeChance) {
      upgrades.push(this.generateRandomUpgrade(waveNumber, difficulty));
    }
    
    return upgrades;
  }

  private generateRandomUpgrade(waveNumber: number, difficulty: number): StructureUpgrade {
    const upgradeTypes = ['damage', 'range', 'attackSpeed', 'health'];
    const selectedType = upgradeTypes[Math.floor(Math.random() * upgradeTypes.length)];
    
    const upgradeId = `upgrade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const scaleFactor = 1 + (waveNumber * 0.1) + (difficulty * 0.05);
    
    const upgrade: StructureUpgrade = {
      id: upgradeId,
      name: `${selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} Enhancement`,
      description: `Increases ${selectedType} by a significant amount.`,
      cost: Math.floor(75 * scaleFactor),
      effect: {},
      applied: false
    };
    
    // Set the specific effect
    switch (selectedType) {
      case 'damage':
        upgrade.effect.damage = Math.floor(15 * scaleFactor);
        break;
      case 'range':
        upgrade.effect.range = Math.floor(1 * scaleFactor);
        break;
      case 'attackSpeed':
        upgrade.effect.attackSpeed = 0.3 * scaleFactor;
        break;
      case 'health':
        upgrade.effect.health = Math.floor(50 * scaleFactor);
        break;
    }
    
    return upgrade;
  }

  public startWave(wave: Wave, gameState: GameState): void {
    this.currentWaveSpawns = [...wave.enemies];
    this.spawnTimer = 0;
    this.currentSpawnIndex = 0;
    
    // Set spawn positions for all enemy spawns
    const spawnPositions = this.getSpawnPositions(gameState);
    
    this.currentWaveSpawns.forEach((spawn, index) => {
      spawn.spawnPosition = spawnPositions[index % spawnPositions.length];
    });
  }

  private getSpawnPositions(gameState: GameState): Position[] {
    const spawnPositions: Position[] = [];
    
    for (let y = 0; y < gameState.grid.length; y++) {
      for (let x = 0; x < gameState.grid[y].length; x++) {
        if (gameState.grid[y][x].type === CellType.SPAWN) {
          spawnPositions.push({ x, y });
        }
      }
    }
    
    // If no spawn points found, use top edge
    if (spawnPositions.length === 0) {
      spawnPositions.push(
        { x: 0, y: 0 },
        { x: Math.floor(gameState.grid[0].length / 2), y: 0 },
        { x: gameState.grid[0].length - 1, y: 0 }
      );
    }
    
    return spawnPositions;
  }

  public updateWaveSpawning(deltaTime: number, gameState: GameState): void {
    if (this.currentSpawnIndex >= this.currentWaveSpawns.length) {
      return; // All spawns completed
    }
    
    this.spawnTimer += deltaTime;
    
    const currentSpawn = this.currentWaveSpawns[this.currentSpawnIndex];
    
    if (this.spawnTimer >= currentSpawn.spawnDelay) {
      this.spawnEnemies(currentSpawn, gameState);
      this.currentSpawnIndex++;
      this.spawnTimer = 0;
    }
  }

  private spawnEnemies(spawn: EnemySpawn, gameState: GameState): void {
    if (!this.enemyManager) {
      console.error('EnemyManager not set in WaveManager');
      return;
    }
    
    for (let i = 0; i < spawn.count; i++) {
      const enemy = this.enemyManager.createEnemy(
        spawn.type,
        spawn.spawnPosition,
        gameState.wave.number,
        gameState.difficulty
      );
      
      // Add slight position variation to prevent overlap
      const variation = 0.3;
      enemy.position.x += (Math.random() - 0.5) * variation;
      enemy.position.y += (Math.random() - 0.5) * variation;
      
      gameState.enemies.set(enemy.id, enemy);
    }
  }

  public isWaveComplete(wave: Wave): boolean {
    return this.currentSpawnIndex >= this.currentWaveSpawns.length;
  }

  public getWaveProgress(wave: Wave): number {
    if (this.currentWaveSpawns.length === 0) return 1;
    return this.currentSpawnIndex / this.currentWaveSpawns.length;
  }

  public getNextEnemyType(wave: Wave): EnemyType | null {
    if (this.currentSpawnIndex >= this.currentWaveSpawns.length) {
      return null;
    }
    
    return this.currentWaveSpawns[this.currentSpawnIndex].type;
  }

  public getTimeUntilNextSpawn(): number {
    if (this.currentSpawnIndex >= this.currentWaveSpawns.length) {
      return 0;
    }
    
    const currentSpawn = this.currentWaveSpawns[this.currentSpawnIndex];
    return Math.max(0, currentSpawn.spawnDelay - this.spawnTimer);
  }

  public getRemainingEnemyCount(): number {
    let remaining = 0;
    
    for (let i = this.currentSpawnIndex; i < this.currentWaveSpawns.length; i++) {
      remaining += this.currentWaveSpawns[i].count;
    }
    
    return remaining;
  }

  public generateSpecialWave(type: 'boss' | 'swarm' | 'elite', waveNumber: number, difficulty: number): Wave {
    const wave: Wave = {
      number: waveNumber,
      enemies: [],
      duration: this.calculateWaveDuration(waveNumber),
      spawnDelay: this.calculateSpawnDelay(waveNumber),
      difficulty,
      rewards: this.generateWaveRewards(waveNumber, difficulty),
      completed: false
    };
    
    switch (type) {
      case 'boss':
        wave.enemies = [{
          type: EnemyType.BOSS,
          count: 1,
          spawnDelay: 2000,
          spawnPosition: { x: 0, y: 0 }
        }];
        wave.rewards.money *= 3;
        wave.rewards.cards.push(...this.generateRewardCards(waveNumber + 5, difficulty));
        break;
        
      case 'swarm':
        wave.enemies = [{
          type: EnemyType.SWARM,
          count: Math.floor(20 + waveNumber * 2),
          spawnDelay: 200,
          spawnPosition: { x: 0, y: 0 }
        }];
        break;
        
      case 'elite':
        const eliteTypes = [EnemyType.TANK, EnemyType.HEAVY, EnemyType.FLYING];
        eliteTypes.forEach(enemyType => {
          wave.enemies.push({
            type: enemyType,
            count: Math.floor(3 + waveNumber * 0.5),
            spawnDelay: 1500,
            spawnPosition: { x: 0, y: 0 }
          });
        });
        wave.rewards.money *= 2;
        break;
    }
    
    return wave;
  }

  public predictNextWaves(currentWave: number, count: number, difficulty: number): Wave[] {
    const predictions: Wave[] = [];
    
    for (let i = 1; i <= count; i++) {
      predictions.push(this.generateWave(currentWave + i, difficulty));
    }
    
    return predictions;
  }
}