import { Card, CardType, CardRarity, CardEffect, Position, GameState, DefenseStructure, Enemy, DefenseType, EffectType, CellType } from '../types/game';

export class CardManager {
  private cardDatabase: Map<string, Card>;
  private activeEffects: ActiveCardEffect[] = [];

  constructor() {
    this.cardDatabase = this.initializeCardDatabase();
  }

  private initializeCardDatabase(): Map<string, Card> {
    const cards = new Map<string, Card>();

    // Instant Cards
    cards.set('airstrike', {
      id: 'airstrike',
      name: 'Airstrike',
      description: 'Deal massive damage to all enemies in a large area',
      type: CardType.INSTANT,
      cost: 150,
      rarity: CardRarity.RARE,
      effect: {
        type: 'area_damage',
        value: 200,
        area: 3,
        target: 'enemies'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('emp_blast', {
      id: 'emp_blast',
      name: 'EMP Blast',
      description: 'Stun all enemies for 3 seconds',
      type: CardType.INSTANT,
      cost: 100,
      rarity: CardRarity.UNCOMMON,
      effect: {
        type: 'stun_all',
        value: 3000,
        target: 'all_enemies'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('repair_nanobots', {
      id: 'repair_nanobots',
      name: 'Repair Nanobots',
      description: 'Instantly repair all structures to full health',
      type: CardType.INSTANT,
      cost: 75,
      rarity: CardRarity.COMMON,
      effect: {
        type: 'heal_all',
        value: 999,
        target: 'all_structures'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('resource_drop', {
      id: 'resource_drop',
      name: 'Resource Drop',
      description: 'Gain 200 credits immediately',
      type: CardType.INSTANT,
      cost: 50,
      rarity: CardRarity.COMMON,
      effect: {
        type: 'gain_money',
        value: 200
      },
      uses: 1,
      maxUses: 1
    });

    // Passive Cards
    cards.set('overcharge', {
      id: 'overcharge',
      name: 'Overcharge',
      description: 'All structures attack 50% faster for 30 seconds',
      type: CardType.PASSIVE,
      cost: 120,
      rarity: CardRarity.UNCOMMON,
      effect: {
        type: 'attack_speed_boost',
        value: 0.5,
        duration: 30000,
        target: 'all_structures'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('armor_piercing', {
      id: 'armor_piercing',
      name: 'Armor Piercing',
      description: 'All attacks ignore 25% of enemy armor for 20 seconds',
      type: CardType.PASSIVE,
      cost: 100,
      rarity: CardRarity.RARE,
      effect: {
        type: 'armor_penetration',
        value: 0.25,
        duration: 20000,
        target: 'all_structures'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('energy_shield', {
      id: 'energy_shield',
      name: 'Energy Shield',
      description: 'Base takes 50% less damage for 45 seconds',
      type: CardType.PASSIVE,
      cost: 150,
      rarity: CardRarity.EPIC,
      effect: {
        type: 'damage_reduction',
        value: 0.5,
        duration: 45000,
        target: 'base'
      },
      uses: 1,
      maxUses: 1
    });

    // Structure Cards
    cards.set('emergency_turret', {
      id: 'emergency_turret',
      name: 'Emergency Turret',
      description: 'Deploy a temporary turret that lasts for one wave',
      type: CardType.STRUCTURE,
      cost: 0,
      rarity: CardRarity.COMMON,
      effect: {
        type: 'spawn_structure',
        value: 1,
        target: 'turret',
        duration: 60000
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('fortress_wall', {
      id: 'fortress_wall',
      name: 'Fortress Wall',
      description: 'Create a line of reinforced walls',
      type: CardType.STRUCTURE,
      cost: 80,
      rarity: CardRarity.UNCOMMON,
      effect: {
        type: 'spawn_wall_line',
        value: 5,
        target: 'wall'
      },
      uses: 1,
      maxUses: 1
    });

    // Upgrade Cards
    cards.set('weapon_upgrade', {
      id: 'weapon_upgrade',
      name: 'Weapon Upgrade',
      description: 'Permanently increase damage of target structure by 50%',
      type: CardType.UPGRADE,
      cost: 100,
      rarity: CardRarity.RARE,
      effect: {
        type: 'permanent_damage_boost',
        value: 0.5,
        target: 'single_structure'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('range_extender', {
      id: 'range_extender',
      name: 'Range Extender',
      description: 'Permanently increase range of target structure by 2',
      type: CardType.UPGRADE,
      cost: 80,
      rarity: CardRarity.UNCOMMON,
      effect: {
        type: 'permanent_range_boost',
        value: 2,
        target: 'single_structure'
      },
      uses: 1,
      maxUses: 1
    });

    // Ability Cards
    cards.set('tactical_nuke', {
      id: 'tactical_nuke',
      name: 'Tactical Nuke',
      description: 'Obliterate everything in a massive area',
      type: CardType.ABILITY,
      cost: 300,
      rarity: CardRarity.LEGENDARY,
      effect: {
        type: 'nuclear_strike',
        value: 1000,
        area: 5,
        target: 'area'
      },
      uses: 1,
      maxUses: 1
    });

    cards.set('time_dilation', {
      id: 'time_dilation',
      name: 'Time Dilation',
      description: 'Slow down all enemies by 75% for 15 seconds',
      type: CardType.ABILITY,
      cost: 200,
      rarity: CardRarity.EPIC,
      effect: {
        type: 'global_slow',
        value: 0.75,
        duration: 15000,
        target: 'all_enemies'
      },
      uses: 1,
      maxUses: 1
    });

    return cards;
  }

  public canPlayCard(card: Card, position: Position, gameState: GameState): boolean {
    // Check if player has enough money
    if (gameState.money < card.cost) {
      return false;
    }

    // Check if card has uses remaining
    if (card.maxUses && card.uses! >= card.maxUses) {
      return false;
    }

    // Check position-specific requirements
    switch (card.type) {
      case CardType.STRUCTURE:
        return this.canPlaceStructureCard(card, position, gameState);
      case CardType.UPGRADE:
        return this.canApplyUpgradeCard(card, position, gameState);
      case CardType.INSTANT:
      case CardType.ABILITY:
        return this.canUseTargetedCard(card, position, gameState);
      case CardType.PASSIVE:
        return true; // Passive cards don't need position validation
      default:
        return false;
    }
  }

  private canPlaceStructureCard(card: Card, position: Position, gameState: GameState): boolean {
    // Check if position is valid for structure placement
    if (position.x < 0 || position.x >= gameState.grid[0].length ||
        position.y < 0 || position.y >= gameState.grid.length) {
      return false;
    }

    const cell = gameState.grid[position.y][position.x];
    return cell.type === CellType.EMPTY && !cell.structure;
  }

  private canApplyUpgradeCard(card: Card, position: Position, gameState: GameState): boolean {
    // Check if there's a structure at the position
    if (position.x < 0 || position.x >= gameState.grid[0].length ||
        position.y < 0 || position.y >= gameState.grid.length) {
      return false;
    }

    const cell = gameState.grid[position.y][position.x];
    return cell.structure !== undefined;
  }

  private canUseTargetedCard(card: Card, position: Position, gameState: GameState): boolean {
    // Most targeted cards can be used anywhere within bounds
    return position.x >= 0 && position.x < gameState.grid[0].length &&
           position.y >= 0 && position.y < gameState.grid.length;
  }

  public playCard(card: Card, position: Position, gameState: GameState): boolean {
    if (!this.canPlayCard(card, position, gameState)) {
      return false;
    }

    // Deduct cost
    gameState.money -= card.cost;

    // Increment uses
    if (card.uses !== undefined) {
      card.uses++;
    }

    // Apply card effect
    this.applyCardEffect(card, position, gameState);

    return true;
  }

  private applyCardEffect(card: Card, position: Position, gameState: GameState): void {
    switch (card.effect.type) {
      case 'area_damage':
        this.applyAreaDamage(position, card.effect, gameState);
        break;
      case 'stun_all':
        this.applyStunAll(card.effect, gameState);
        break;
      case 'heal_all':
        this.applyHealAll(card.effect, gameState);
        break;
      case 'gain_money':
        this.applyGainMoney(card.effect, gameState);
        break;
      case 'attack_speed_boost':
        this.applyAttackSpeedBoost(card.effect, gameState);
        break;
      case 'armor_penetration':
        this.applyArmorPenetration(card.effect, gameState);
        break;
      case 'damage_reduction':
        this.applyDamageReduction(card.effect, gameState);
        break;
      case 'spawn_structure':
        this.applySpawnStructure(position, card.effect, gameState);
        break;
      case 'spawn_wall_line':
        this.applySpawnWallLine(position, card.effect, gameState);
        break;
      case 'permanent_damage_boost':
        this.applyPermanentDamageBoost(position, card.effect, gameState);
        break;
      case 'permanent_range_boost':
        this.applyPermanentRangeBoost(position, card.effect, gameState);
        break;
      case 'nuclear_strike':
        this.applyNuclearStrike(position, card.effect, gameState);
        break;
      case 'global_slow':
        this.applyGlobalSlow(card.effect, gameState);
        break;
    }
  }

  private applyAreaDamage(position: Position, effect: CardEffect, gameState: GameState): void {
    const radius = effect.area || 1;
    
    gameState.enemies.forEach(enemy => {
      const distance = this.calculateDistance(position, enemy.position);
      if (distance <= radius) {
        const damageMultiplier = 1 - (distance / radius) * 0.5; // Damage falloff
        enemy.health -= effect.value * damageMultiplier;
      }
    });
  }

  private applyStunAll(effect: CardEffect, gameState: GameState): void {
    gameState.enemies.forEach(enemy => {
      enemy.effects.push({
        type: EffectType.STUN,
        duration: effect.value / 1000, // Convert to seconds
        strength: 1,
        source: 'card_emp_blast'
      });
    });
  }

  private applyHealAll(effect: CardEffect, gameState: GameState): void {
    gameState.structures.forEach(structure => {
      structure.health = Math.min(structure.maxHealth, structure.health + effect.value);
    });
  }

  private applyGainMoney(effect: CardEffect, gameState: GameState): void {
    gameState.money += effect.value;
  }

  private applyAttackSpeedBoost(effect: CardEffect, gameState: GameState): void {
    const activeEffect: ActiveCardEffect = {
      id: this.generateEffectId(),
      type: 'attack_speed_boost',
      value: effect.value,
      duration: effect.duration || 0,
      startTime: performance.now(),
      target: 'all_structures'
    };
    
    this.activeEffects.push(activeEffect);
  }

  private applyArmorPenetration(effect: CardEffect, gameState: GameState): void {
    const activeEffect: ActiveCardEffect = {
      id: this.generateEffectId(),
      type: 'armor_penetration',
      value: effect.value,
      duration: effect.duration || 0,
      startTime: performance.now(),
      target: 'all_structures'
    };
    
    this.activeEffects.push(activeEffect);
  }

  private applyDamageReduction(effect: CardEffect, gameState: GameState): void {
    const activeEffect: ActiveCardEffect = {
      id: this.generateEffectId(),
      type: 'damage_reduction',
      value: effect.value,
      duration: effect.duration || 0,
      startTime: performance.now(),
      target: 'base'
    };
    
    this.activeEffects.push(activeEffect);
  }

  private applySpawnStructure(position: Position, effect: CardEffect, gameState: GameState): void {
    // This would integrate with DefenseManager to create a temporary structure
    // For now, we'll create a basic turret
    const structureType = effect.target === 'turret' ? DefenseType.TURRET : DefenseType.WALL;
    
    // Create temporary structure (implementation would depend on DefenseManager integration)
    console.log(`Spawning ${structureType} at position ${position.x}, ${position.y}`);
  }

  private applySpawnWallLine(position: Position, effect: CardEffect, gameState: GameState): void {
    const wallCount = effect.value;
    
    // Create a line of walls starting from the position
    for (let i = 0; i < wallCount; i++) {
      const wallPosition = { x: position.x + i, y: position.y };
      
      if (wallPosition.x < gameState.grid[0].length && 
          gameState.grid[wallPosition.y][wallPosition.x].type === CellType.EMPTY) {
        console.log(`Spawning wall at position ${wallPosition.x}, ${wallPosition.y}`);
      }
    }
  }

  private applyPermanentDamageBoost(position: Position, effect: CardEffect, gameState: GameState): void {
    const cell = gameState.grid[position.y][position.x];
    if (cell.structure) {
      cell.structure.damage = Math.floor(cell.structure.damage * (1 + effect.value));
    }
  }

  private applyPermanentRangeBoost(position: Position, effect: CardEffect, gameState: GameState): void {
    const cell = gameState.grid[position.y][position.x];
    if (cell.structure) {
      cell.structure.range += effect.value;
    }
  }

  private applyNuclearStrike(position: Position, effect: CardEffect, gameState: GameState): void {
    const radius = effect.area || 3;
    
    // Damage all enemies in area
    gameState.enemies.forEach(enemy => {
      const distance = this.calculateDistance(position, enemy.position);
      if (distance <= radius) {
        enemy.health -= effect.value;
      }
    });
    
    // Also damage structures (friendly fire)
    gameState.structures.forEach(structure => {
      const distance = this.calculateDistance(position, structure.position);
      if (distance <= radius) {
        structure.health -= effect.value * 0.3; // Reduced friendly fire damage
      }
    });
  }

  private applyGlobalSlow(effect: CardEffect, gameState: GameState): void {
    gameState.enemies.forEach(enemy => {
      enemy.effects.push({
        type: EffectType.SLOW,
        duration: effect.duration! / 1000,
        strength: effect.value,
        source: 'card_time_dilation'
      });
    });
  }

  public update(deltaTime: number, gameState: GameState): void {
    // Update active card effects
    this.activeEffects = this.activeEffects.filter(effect => {
      const elapsed = performance.now() - effect.startTime;
      return elapsed < effect.duration;
    });
  }

  public getActiveEffects(): ActiveCardEffect[] {
    return [...this.activeEffects];
  }

  public hasActiveEffect(type: string): boolean {
    return this.activeEffects.some(effect => effect.type === type);
  }

  public getEffectMultiplier(type: string): number {
    const effect = this.activeEffects.find(e => e.type === type);
    return effect ? effect.value : 0;
  }

  public generateRandomCard(rarity?: CardRarity): Card {
    const availableCards = Array.from(this.cardDatabase.values());
    
    let filteredCards = availableCards;
    if (rarity) {
      filteredCards = availableCards.filter(card => card.rarity === rarity);
    }
    
    if (filteredCards.length === 0) {
      filteredCards = availableCards;
    }
    
    const selectedCard = filteredCards[Math.floor(Math.random() * filteredCards.length)];
    
    // Create a copy with fresh uses
    return {
      ...selectedCard,
      id: `${selectedCard.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      uses: 0
    };
  }

  public getCardsByType(type: CardType): Card[] {
    return Array.from(this.cardDatabase.values()).filter(card => card.type === type);
  }

  public getCardsByRarity(rarity: CardRarity): Card[] {
    return Array.from(this.cardDatabase.values()).filter(card => card.rarity === rarity);
  }

  public createDeck(cardIds: string[]): Card[] {
    const deck: Card[] = [];
    
    cardIds.forEach(id => {
      const baseCard = this.cardDatabase.get(id);
      if (baseCard) {
        deck.push({
          ...baseCard,
          id: `${baseCard.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          uses: 0
        });
      }
    });
    
    return deck;
  }

  public shuffleDeck(deck: Card[]): Card[] {
    const shuffled = [...deck];
    
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    return shuffled;
  }

  public drawCards(deck: Card[], count: number): { drawn: Card[], remaining: Card[] } {
    const drawn = deck.slice(0, count);
    const remaining = deck.slice(count);
    
    return { drawn, remaining };
  }

  private calculateDistance(pos1: Position, pos2: Position): number {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  private generateEffectId(): string {
    return `effect_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  public getCardDatabase(): Map<string, Card> {
    return new Map(this.cardDatabase);
  }

  public addCustomCard(card: Card): void {
    this.cardDatabase.set(card.id, card);
  }

  public removeCard(cardId: string): boolean {
    return this.cardDatabase.delete(cardId);
  }
}

// Helper interface for active card effects
interface ActiveCardEffect {
  id: string;
  type: string;
  value: number;
  duration: number;
  startTime: number;
  target: string;
}