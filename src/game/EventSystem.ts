import { GameEvent } from '../types/game';

export class EventSystem {
  private listeners: Map<string, EventListener[]> = new Map();
  private eventQueue: GameEvent[] = [];
  private isProcessing: boolean = false;

  public subscribe(eventType: string, callback: EventCallback): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }

    const listener: EventListener = {
      id: this.generateListenerId(),
      callback,
      once: false
    };

    this.listeners.get(eventType)!.push(listener);
  }

  public subscribeOnce(eventType: string, callback: EventCallback): void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }

    const listener: EventListener = {
      id: this.generateListenerId(),
      callback,
      once: true
    };

    this.listeners.get(eventType)!.push(listener);
  }

  public unsubscribe(eventType: string, listenerId?: string): void {
    if (!this.listeners.has(eventType)) {
      return;
    }

    const listeners = this.listeners.get(eventType)!;

    if (listenerId) {
      // Remove specific listener
      const index = listeners.findIndex(listener => listener.id === listenerId);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    } else {
      // Remove all listeners for this event type
      this.listeners.set(eventType, []);
    }
  }

  public emit(eventType: string, data?: any): void {
    const event: GameEvent = {
      type: eventType,
      data: data || {},
      timestamp: performance.now()
    };

    if (this.isProcessing) {
      // Queue the event if we're currently processing events
      this.eventQueue.push(event);
    } else {
      this.processEvent(event);
    }
  }

  public emitAsync(eventType: string, data?: any): Promise<void> {
    return new Promise((resolve) => {
      this.emit(eventType, data);
      // Use setTimeout to ensure the event is processed before resolving
      setTimeout(resolve, 0);
    });
  }

  private processEvent(event: GameEvent): void {
    const listeners = this.listeners.get(event.type);
    if (!listeners || listeners.length === 0) {
      return;
    }

    this.isProcessing = true;

    // Create a copy of listeners to avoid issues if listeners are modified during processing
    const listenersToProcess = [...listeners];

    listenersToProcess.forEach(listener => {
      try {
        listener.callback(event.data, event);
      } catch (error) {
        console.error(`Error in event listener for ${event.type}:`, error);
      }

      // Remove one-time listeners
      if (listener.once) {
        const index = listeners.indexOf(listener);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    });

    this.isProcessing = false;

    // Process any queued events
    if (this.eventQueue.length > 0) {
      const queuedEvent = this.eventQueue.shift()!;
      this.processEvent(queuedEvent);
    }
  }

  public processQueuedEvents(): void {
    while (this.eventQueue.length > 0 && !this.isProcessing) {
      const event = this.eventQueue.shift()!;
      this.processEvent(event);
    }
  }

  public hasListeners(eventType: string): boolean {
    const listeners = this.listeners.get(eventType);
    return listeners !== undefined && listeners.length > 0;
  }

  public getListenerCount(eventType: string): number {
    const listeners = this.listeners.get(eventType);
    return listeners ? listeners.length : 0;
  }

  public getAllEventTypes(): string[] {
    return Array.from(this.listeners.keys());
  }

  public clear(): void {
    this.listeners.clear();
    this.eventQueue.length = 0;
    this.isProcessing = false;
  }

  public clearEventType(eventType: string): void {
    this.listeners.delete(eventType);
  }

  private generateListenerId(): string {
    return `listener_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Predefined game events for type safety
  public static readonly EVENTS = {
    // Game lifecycle events
    GAME_START: 'game-start',
    GAME_PAUSE: 'game-pause',
    GAME_RESUME: 'game-resume',
    GAME_OVER: 'game-over',
    GAME_WIN: 'game-win',

    // Wave events
    WAVE_START: 'wave-start',
    WAVE_COMPLETE: 'wave-complete',
    WAVE_FAILED: 'wave-failed',
    NEXT_WAVE_COUNTDOWN: 'next-wave-countdown',

    // Enemy events
    ENEMY_SPAWNED: 'enemy-spawned',
    ENEMY_DEFEATED: 'enemy-defeated',
    ENEMY_REACHED_BASE: 'enemy-reached-base',
    ENEMY_DAMAGED: 'enemy-damaged',

    // Structure events
    STRUCTURE_BUILT: 'structure-built',
    STRUCTURE_UPGRADED: 'structure-upgraded',
    STRUCTURE_DAMAGED: 'structure-damaged',
    STRUCTURE_DESTROYED: 'structure-destroyed',
    STRUCTURE_REPAIRED: 'structure-repaired',

    // Base events
    BASE_DAMAGED: 'base-damaged',
    BASE_REPAIRED: 'base-repaired',
    BASE_SHIELD_ACTIVATED: 'base-shield-activated',

    // Economy events
    MONEY_GAINED: 'money-gained',
    MONEY_SPENT: 'money-spent',
    INSUFFICIENT_FUNDS: 'insufficient-funds',

    // Card events
    CARD_DRAWN: 'card-drawn',
    CARD_PLAYED: 'card-played',
    CARD_DISCARDED: 'card-discarded',
    DECK_SHUFFLED: 'deck-shuffled',

    // UI events
    STRUCTURE_SELECTED: 'structure-selected',
    CARD_SELECTED: 'card-selected',
    GRID_CLICKED: 'grid-clicked',
    UI_UPDATED: 'ui-updated',

    // Achievement events
    ACHIEVEMENT_UNLOCKED: 'achievement-unlocked',
    MILESTONE_REACHED: 'milestone-reached',

    // Audio events
    PLAY_SOUND: 'play-sound',
    PLAY_MUSIC: 'play-music',
    STOP_SOUND: 'stop-sound',

    // Save/Load events
    GAME_SAVED: 'game-saved',
    GAME_LOADED: 'game-loaded',
    SAVE_FAILED: 'save-failed',
    LOAD_FAILED: 'load-failed'
  } as const;

  // Helper methods for common game events
  public emitGameStart(data?: any): void {
    this.emit(EventSystem.EVENTS.GAME_START, data);
  }

  public emitGameOver(data?: any): void {
    this.emit(EventSystem.EVENTS.GAME_OVER, data);
  }

  public emitWaveStart(waveNumber: number, data?: any): void {
    this.emit(EventSystem.EVENTS.WAVE_START, { waveNumber, ...data });
  }

  public emitWaveComplete(waveNumber: number, data?: any): void {
    this.emit(EventSystem.EVENTS.WAVE_COMPLETE, { waveNumber, ...data });
  }

  public emitEnemyDefeated(enemyId: string, enemyType: string, reward: number, data?: any): void {
    this.emit(EventSystem.EVENTS.ENEMY_DEFEATED, { 
      enemyId, 
      enemyType, 
      reward, 
      ...data 
    });
  }

  public emitStructureBuilt(structureId: string, structureType: string, position: any, cost: number): void {
    this.emit(EventSystem.EVENTS.STRUCTURE_BUILT, {
      structureId,
      structureType,
      position,
      cost
    });
  }

  public emitStructureDamaged(structureId: string, damage: number, remainingHealth: number): void {
    this.emit(EventSystem.EVENTS.STRUCTURE_DAMAGED, {
      structureId,
      damage,
      remainingHealth
    });
  }

  public emitBaseDamaged(damage: number, remainingHealth: number): void {
    this.emit(EventSystem.EVENTS.BASE_DAMAGED, {
      damage,
      remainingHealth
    });
  }

  public emitMoneyGained(amount: number, source: string): void {
    this.emit(EventSystem.EVENTS.MONEY_GAINED, {
      amount,
      source
    });
  }

  public emitMoneySpent(amount: number, purpose: string): void {
    this.emit(EventSystem.EVENTS.MONEY_SPENT, {
      amount,
      purpose
    });
  }

  public emitCardPlayed(cardId: string, cardName: string, cost: number, position?: any): void {
    this.emit(EventSystem.EVENTS.CARD_PLAYED, {
      cardId,
      cardName,
      cost,
      position
    });
  }

  public emitAchievementUnlocked(achievementId: string, achievementName: string): void {
    this.emit(EventSystem.EVENTS.ACHIEVEMENT_UNLOCKED, {
      achievementId,
      achievementName
    });
  }

  public emitPlaySound(soundId: string, volume?: number, loop?: boolean): void {
    this.emit(EventSystem.EVENTS.PLAY_SOUND, {
      soundId,
      volume: volume || 1.0,
      loop: loop || false
    });
  }

  // Event batching for performance
  private batchedEvents: GameEvent[] = [];
  private batchTimeout: number | null = null;

  public emitBatched(eventType: string, data?: any): void {
    const event: GameEvent = {
      type: eventType,
      data: data || {},
      timestamp: performance.now()
    };

    this.batchedEvents.push(event);

    if (this.batchTimeout === null) {
      this.batchTimeout = window.setTimeout(() => {
        this.processBatchedEvents();
      }, 16); // Process batched events every frame (60fps)
    }
  }

  private processBatchedEvents(): void {
    const eventsToProcess = [...this.batchedEvents];
    this.batchedEvents.length = 0;
    this.batchTimeout = null;

    // Group events by type for more efficient processing
    const eventGroups = new Map<string, GameEvent[]>();
    
    eventsToProcess.forEach(event => {
      if (!eventGroups.has(event.type)) {
        eventGroups.set(event.type, []);
      }
      eventGroups.get(event.type)!.push(event);
    });

    // Process each group
    eventGroups.forEach((events, eventType) => {
      const listeners = this.listeners.get(eventType);
      if (listeners && listeners.length > 0) {
        events.forEach(event => {
          this.processEvent(event);
        });
      }
    });
  }

  // Event debugging and logging
  private debugMode: boolean = false;
  private eventLog: GameEvent[] = [];
  private maxLogSize: number = 1000;

  public enableDebugMode(): void {
    this.debugMode = true;
  }

  public disableDebugMode(): void {
    this.debugMode = false;
  }

  public getEventLog(): GameEvent[] {
    return [...this.eventLog];
  }

  public clearEventLog(): void {
    this.eventLog.length = 0;
  }

  private logEvent(event: GameEvent): void {
    if (this.debugMode) {
      console.log(`[EventSystem] ${event.type}:`, event.data);
    }

    this.eventLog.push(event);
    
    // Keep log size manageable
    if (this.eventLog.length > this.maxLogSize) {
      this.eventLog.shift();
    }
  }

  // Override processEvent to include logging
  private originalProcessEvent = this.processEvent;
  
  public enableLogging(): void {
    this.processEvent = (event: GameEvent) => {
      this.logEvent(event);
      this.originalProcessEvent.call(this, event);
    };
  }

  public disableLogging(): void {
    this.processEvent = this.originalProcessEvent;
  }
}

// Type definitions
type EventCallback = (data: any, event: GameEvent) => void;

interface EventListener {
  id: string;
  callback: EventCallback;
  once: boolean;
}