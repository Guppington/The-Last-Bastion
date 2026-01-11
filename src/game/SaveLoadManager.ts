import { GameState, SaveData } from '../types/game';

export class SaveLoadManager {
  private readonly SAVE_KEY = 'last_bastion_save';
  private readonly VERSION = '1.0.0';

  public saveGame(gameState: GameState, playerId?: string): boolean {
    try {
      const saveData: SaveData = {
        gameState: this.serializeGameState(gameState),
        timestamp: Date.now(),
        version: this.VERSION,
        playerId: playerId || 'local'
      };

      // Save to localStorage
      localStorage.setItem(this.SAVE_KEY, JSON.stringify(saveData));
      
      // If online, also save to server
      if (playerId && playerId !== 'local') {
        this.saveToServer(saveData);
      }

      console.log('Game saved successfully');
      return true;
    } catch (error) {
      console.error('Failed to save game:', error);
      return false;
    }
  }

  public async loadGame(playerId?: string): Promise<GameState | null> {
    try {
      // Try to load from localStorage first
      const localSave = localStorage.getItem(this.SAVE_KEY);
      
      if (localSave) {
        const saveData: SaveData = JSON.parse(localSave);
        
        // Check version compatibility
        if (this.isVersionCompatible(saveData.version)) {
          const gameState = this.deserializeGameState(saveData.gameState);
          console.log('Game loaded from local storage');
          return gameState;
        } else {
          console.warn('Save file version incompatible, starting new game');
          this.clearSave();
        }
      }

      // If online, try to load from server
      if (playerId && playerId !== 'local') {
        return await this.loadFromServer(playerId);
      }

      return null;
    } catch (error) {
      console.error('Failed to load game:', error);
      return null;
    }
  }

  public hasSaveData(): boolean {
    return localStorage.getItem(this.SAVE_KEY) !== null;
  }

  public clearSave(): void {
    localStorage.removeItem(this.SAVE_KEY);
    console.log('Save data cleared');
  }

  public getSaveInfo(): { timestamp: number; version: string; playerId: string } | null {
    try {
      const localSave = localStorage.getItem(this.SAVE_KEY);
      if (localSave) {
        const saveData: SaveData = JSON.parse(localSave);
        return {
          timestamp: saveData.timestamp,
          version: saveData.version,
          playerId: saveData.playerId
        };
      }
      return null;
    } catch (error) {
      console.error('Failed to get save info:', error);
      return null;
    }
  }

  private serializeGameState(gameState: GameState): any {
    // Convert Maps to objects for JSON serialization
    const serialized = {
      ...gameState,
      structures: Object.fromEntries(gameState.structures),
      enemies: Object.fromEntries(gameState.enemies)
    };

    return serialized;
  }

  private deserializeGameState(serializedState: any): GameState {
    // Convert objects back to Maps
    const gameState: GameState = {
      ...serializedState,
      structures: new Map(Object.entries(serializedState.structures || {})),
      enemies: new Map(Object.entries(serializedState.enemies || {}))
    };

    return gameState;
  }

  private isVersionCompatible(version: string): boolean {
    // Simple version compatibility check
    const [major, minor] = version.split('.').map(Number);
    const [currentMajor, currentMinor] = this.VERSION.split('.').map(Number);
    
    // Compatible if major version matches and minor version is not newer
    return major === currentMajor && minor <= currentMinor;
  }

  private async saveToServer(saveData: SaveData): Promise<void> {
    try {
      const response = await fetch('/api/game-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          playerId: saveData.playerId,
          gameState: saveData.gameState
        })
      });

      if (!response.ok) {
        throw new Error(`Server save failed: ${response.statusText}`);
      }

      console.log('Game saved to server');
    } catch (error) {
      console.error('Failed to save to server:', error);
      // Don't throw - local save is still valid
    }
  }

  private async loadFromServer(playerId: string): Promise<GameState | null> {
    try {
      const response = await fetch(`/api/game-sessions/player/${playerId}?limit=1`);
      
      if (!response.ok) {
        throw new Error(`Server load failed: ${response.statusText}`);
      }

      const sessions = await response.json();
      
      if (sessions.length > 0 && sessions[0].gameState) {
        const gameState = this.deserializeGameState(sessions[0].gameState);
        console.log('Game loaded from server');
        return gameState;
      }

      return null;
    } catch (error) {
      console.error('Failed to load from server:', error);
      return null;
    }
  }

  // Auto-save functionality
  private autoSaveInterval: number | null = null;

  public enableAutoSave(gameStateProvider: () => GameState, intervalMs: number = 30000): void {
    this.disableAutoSave(); // Clear any existing interval
    
    this.autoSaveInterval = window.setInterval(() => {
      const gameState = gameStateProvider();
      this.saveGame(gameState);
    }, intervalMs);

    console.log(`Auto-save enabled (every ${intervalMs / 1000}s)`);
  }

  public disableAutoSave(): void {
    if (this.autoSaveInterval !== null) {
      clearInterval(this.autoSaveInterval);
      this.autoSaveInterval = null;
      console.log('Auto-save disabled');
    }
  }

  // Export/Import functionality for sharing saves
  public exportSave(): string | null {
    try {
      const localSave = localStorage.getItem(this.SAVE_KEY);
      if (localSave) {
        // Encode to base64 for easy sharing
        return btoa(localSave);
      }
      return null;
    } catch (error) {
      console.error('Failed to export save:', error);
      return null;
    }
  }

  public importSave(encodedSave: string): boolean {
    try {
      // Decode from base64
      const saveData = atob(encodedSave);
      const parsed = JSON.parse(saveData);
      
      // Validate save data structure
      if (this.validateSaveData(parsed)) {
        localStorage.setItem(this.SAVE_KEY, saveData);
        console.log('Save imported successfully');
        return true;
      } else {
        console.error('Invalid save data format');
        return false;
      }
    } catch (error) {
      console.error('Failed to import save:', error);
      return false;
    }
  }

  private validateSaveData(data: any): boolean {
    return (
      data &&
      typeof data === 'object' &&
      data.gameState &&
      data.timestamp &&
      data.version &&
      data.playerId
    );
  }

  // Cloud save synchronization
  public async syncWithCloud(playerId: string): Promise<boolean> {
    try {
      const localSave = this.getSaveInfo();
      const cloudSave = await this.getCloudSaveInfo(playerId);

      if (!localSave && !cloudSave) {
        return true; // Nothing to sync
      }

      if (!localSave && cloudSave) {
        // Download from cloud
        const gameState = await this.loadFromServer(playerId);
        if (gameState) {
          this.saveGame(gameState, playerId);
          console.log('Downloaded save from cloud');
        }
        return true;
      }

      if (localSave && !cloudSave) {
        // Upload to cloud
        const gameState = await this.loadGame();
        if (gameState) {
          await this.saveToServer({
            gameState: this.serializeGameState(gameState),
            timestamp: localSave.timestamp,
            version: localSave.version,
            playerId
          });
          console.log('Uploaded save to cloud');
        }
        return true;
      }

      if (localSave && cloudSave) {
        // Sync based on timestamp
        if (cloudSave.timestamp > localSave.timestamp) {
          // Cloud is newer, download
          const gameState = await this.loadFromServer(playerId);
          if (gameState) {
            this.saveGame(gameState, playerId);
            console.log('Downloaded newer save from cloud');
          }
        } else if (localSave.timestamp > cloudSave.timestamp) {
          // Local is newer, upload
          const gameState = await this.loadGame();
          if (gameState) {
            await this.saveToServer({
              gameState: this.serializeGameState(gameState),
              timestamp: localSave.timestamp,
              version: localSave.version,
              playerId
            });
            console.log('Uploaded newer save to cloud');
          }
        }
        return true;
      }

      return true;
    } catch (error) {
      console.error('Failed to sync with cloud:', error);
      return false;
    }
  }

  private async getCloudSaveInfo(playerId: string): Promise<{ timestamp: number; version: string } | null> {
    try {
      const response = await fetch(`/api/game-sessions/player/${playerId}?limit=1`);
      
      if (!response.ok) {
        return null;
      }

      const sessions = await response.json();
      
      if (sessions.length > 0) {
        return {
          timestamp: new Date(sessions[0].startTime).getTime(),
          version: '1.0.0' // Would be stored in the session data
        };
      }

      return null;
    } catch (error) {
      console.error('Failed to get cloud save info:', error);
      return null;
    }
  }

  // Backup management
  public createBackup(): string | null {
    try {
      const saveInfo = this.getSaveInfo();
      if (saveInfo) {
        const backupKey = `${this.SAVE_KEY}_backup_${saveInfo.timestamp}`;
        const saveData = localStorage.getItem(this.SAVE_KEY);
        if (saveData) {
          localStorage.setItem(backupKey, saveData);
          console.log('Backup created:', backupKey);
          return backupKey;
        }
      }
      return null;
    } catch (error) {
      console.error('Failed to create backup:', error);
      return null;
    }
  }

  public listBackups(): Array<{ key: string; timestamp: number }> {
    const backups: Array<{ key: string; timestamp: number }> = [];
    
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`${this.SAVE_KEY}_backup_`)) {
          const timestampStr = key.split('_').pop();
          if (timestampStr) {
            const timestamp = parseInt(timestampStr);
            backups.push({ key, timestamp });
          }
        }
      }
      
      // Sort by timestamp (newest first)
      backups.sort((a, b) => b.timestamp - a.timestamp);
    } catch (error) {
      console.error('Failed to list backups:', error);
    }
    
    return backups;
  }

  public restoreBackup(backupKey: string): boolean {
    try {
      const backupData = localStorage.getItem(backupKey);
      if (backupData) {
        localStorage.setItem(this.SAVE_KEY, backupData);
        console.log('Backup restored:', backupKey);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to restore backup:', error);
      return false;
    }
  }

  public deleteBackup(backupKey: string): boolean {
    try {
      localStorage.removeItem(backupKey);
      console.log('Backup deleted:', backupKey);
      return true;
    } catch (error) {
      console.error('Failed to delete backup:', error);
      return false;
    }
  }
}