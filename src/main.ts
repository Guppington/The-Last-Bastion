import { GameEngine } from './game/GameEngine';
import { GameConfig, CellType, GamePhase } from './types/game';
import './styles/main.css';

// Game configuration
const gameConfig: GameConfig = {
  gridWidth: 20,
  gridHeight: 15,
  cellSize: 32,
  initialMoney: 100,
  initialHealth: 100,
  wavePreparationTime: 30000, // 30 seconds
  autoRepairRate: 2, // health per second
  difficultyScaling: 0.1
};

class LastBastionGame {
  private gameEngine: GameEngine | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private isInitialized: boolean = false;

  constructor() {
    this.initializeGame();
  }

  private async initializeGame(): Promise<void> {
    try {
      // Show loading screen
      this.updateLoadingProgress(0, 'Initializing game systems...');

      // Get canvas element
      this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
      if (!this.canvas) {
        throw new Error('Game canvas not found');
      }

      this.updateLoadingProgress(20, 'Setting up game engine...');

      // Initialize game engine with error handling
      try {
        this.gameEngine = new GameEngine(this.canvas, gameConfig);
        console.log('Game engine initialized successfully');
      } catch (engineError) {
        console.error('Game engine initialization failed:', engineError);
        const errorMessage = engineError instanceof Error ? engineError.message : 'Unknown error';
        throw new Error(`Game engine failed to initialize: ${errorMessage}`);
      }

      this.updateLoadingProgress(40, 'Loading game assets...');

      // Simulate asset loading
      await this.loadAssets();

      this.updateLoadingProgress(60, 'Initializing game world...');

      // Set up event listeners
      this.setupEventListeners();

      this.updateLoadingProgress(80, 'Preparing first wave...');

      // Initialize UI
      this.initializeUI();

      this.updateLoadingProgress(100, 'Ready to defend!');

      // Hide loading screen and show game
      setTimeout(() => {
        this.hideLoadingScreen();
        this.startGame();
      }, 1000);

    } catch (error) {
      console.error('Failed to initialize game:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      this.showError(`Failed to initialize game: ${errorMessage}. Please refresh and try again.`);
    }
  }

  private async loadAssets(): Promise<void> {
    // Simulate loading time for assets
    return new Promise(resolve => {
      setTimeout(resolve, 1000);
    });
  }

  private setupEventListeners(): void {
    // Window resize handler
    window.addEventListener('resize', this.handleResize.bind(this));

    // Keyboard controls
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    document.addEventListener('keyup', this.handleKeyUp.bind(this));

    // Canvas click handler for tower placement
    if (this.canvas) {
      this.canvas.addEventListener('click', this.handleCanvasClick.bind(this));
    }

    // UI button handlers
    this.setupUIEventListeners();
  }

  private setupUIEventListeners(): void {
    // Defense structure buttons
    const defenseButtons = document.querySelectorAll('.defense-item');
    defenseButtons.forEach(button => {
      button.addEventListener('click', this.handleDefenseSelection.bind(this));
    });

    // Card buttons
    const cardButtons = document.querySelectorAll('.card-item');
    cardButtons.forEach(button => {
      button.addEventListener('click', this.handleCardSelection.bind(this));
    });

    // Game control buttons
    const pauseButton = document.getElementById('pauseButton');
    if (pauseButton) {
      pauseButton.addEventListener('click', this.togglePause.bind(this));
    }

    const speedButton = document.getElementById('speedButton');
    if (speedButton) {
      speedButton.addEventListener('click', this.toggleSpeed.bind(this));
    }

    const startWaveButton = document.getElementById('startWaveButton');
    if (startWaveButton) {
      startWaveButton.addEventListener('click', this.startNextWave.bind(this));
    }
  }

  private initializeUI(): void {
    // Populate defense structures
    this.populateDefenseList();
    
    // Populate initial cards
    this.populateCardList();
    
    // Set up upgrade panel
    this.populateUpgradeList();
    
    // Initialize wave info
    this.updateWaveInfo();
  }

  private populateDefenseList(): void {
    const defenseList = document.getElementById('defenseList');
    if (!defenseList) return;

    const defenseTypes = [
      { type: 'TURRET', name: 'Turret', cost: 50, description: 'Basic defense tower', damage: '25 DPS', range: '3 tiles' },
      { type: 'CANNON', name: 'Cannon', cost: 100, description: 'Heavy damage, slow fire rate', damage: '60 DMG', range: '4 tiles' },
      { type: 'LASER', name: 'Laser', cost: 75, description: 'Fast firing, moderate damage', damage: '15 DPS', range: '5 tiles' },
      { type: 'MISSILE', name: 'Missile', cost: 150, description: 'Long range, area damage', damage: '100 AOE', range: '6 tiles' },
      { type: 'WALL', name: 'Wall', cost: 25, description: 'Blocks enemy movement', damage: 'N/A', range: 'N/A' },
      { type: 'SLOW', name: 'Slow Tower', cost: 60, description: 'Slows nearby enemies', damage: '5 DPS', range: '3 tiles' }
    ];

    defenseList.innerHTML = '';
    defenseTypes.forEach(defense => {
      const item = document.createElement('div');
      item.className = 'defense-item';
      item.dataset.type = defense.type;
      item.innerHTML = `
        <div>
          <div class="defense-name">${defense.name}</div>
          <div class="defense-description">${defense.description}</div>
          <div class="defense-stats">
            <span class="stat-damage">${defense.damage}</span> |
            <span class="stat-range">${defense.range}</span>
          </div>
        </div>
        <div class="defense-cost">$${defense.cost}</div>
      `;
      
      // Add click event listener
      item.addEventListener('click', () => {
        this.selectDefenseType(defense.type, defense.cost);
      });
      
      defenseList.appendChild(item);
    });
  }

  private selectedDefenseType: string | null = null;
  private selectedDefenseCost: number = 0;

  private selectDefenseType(defenseType: string, cost: number): void {
    // Clear previous selections
    document.querySelectorAll('.defense-item').forEach(item => {
      item.classList.remove('selected');
    });
    
    // Select the clicked defense
    const clickedItem = document.querySelector(`[data-type="${defenseType}"]`);
    if (clickedItem) {
      clickedItem.classList.add('selected');
    }
    
    this.selectedDefenseType = defenseType;
    this.selectedDefenseCost = cost;
    
    // Update cursor and instructions
    this.updateBuildingInstructions(defenseType, cost);
    
    console.log(`Selected defense: ${defenseType} (Cost: $${cost})`);
  }

  private updateBuildingInstructions(defenseType: string, cost: number): void {
    // Create or update instruction overlay
    let instructions = document.getElementById('buildingInstructions');
    if (!instructions) {
      instructions = document.createElement('div');
      instructions.id = 'buildingInstructions';
      instructions.className = 'building-instructions';
      document.body.appendChild(instructions);
    }
    
    instructions.innerHTML = `
      <div class="instruction-content">
        <div class="instruction-title">Building: ${defenseType}</div>
        <div class="instruction-cost">Cost: $${cost}</div>
        <div class="instruction-text">Click on an empty grid cell to place this defense</div>
        <div class="instruction-cancel">Press ESC to cancel</div>
      </div>
    `;
    instructions.style.display = 'block';
  }

  private clearSelection(): void {
    document.querySelectorAll('.defense-item').forEach(item => {
      item.classList.remove('selected');
    });
    document.querySelectorAll('.card-item').forEach(item => {
      item.classList.remove('selected');
    });
    
    this.selectedDefenseType = null;
    this.selectedDefenseCost = 0;
    
    const instructions = document.getElementById('buildingInstructions');
    if (instructions) {
      instructions.style.display = 'none';
    }
  }

  private populateCardList(): void {
    const cardList = document.getElementById('cardList');
    if (!cardList) return;

    // This would be populated with actual cards from the game state
    cardList.innerHTML = '<div class="card-placeholder">Cards will appear here during gameplay</div>';
  }

  private populateUpgradeList(structure?: any): void {
    const upgradeList = document.getElementById('upgradeList');
    if (!upgradeList) return;

    if (!structure) {
      upgradeList.innerHTML = '<div class="upgrade-placeholder">Select a structure to see upgrades</div>';
      return;
    }

    upgradeList.innerHTML = `
      <div class="structure-info">
        <h4>${structure.type} - Level ${structure.level}</h4>
        <div class="structure-stats">
          <div>Health: ${structure.health}/${structure.maxHealth}</div>
          <div>Damage: ${structure.damage}</div>
          <div>Range: ${structure.range}</div>
          <div>Attack Speed: ${structure.attackSpeed}</div>
        </div>
        <button class="upgrade-btn" onclick="upgradeStructure('${structure.id}')">
          Upgrade ($${this.getUpgradeCost(structure)})
        </button>
      </div>
    `;
  }

  private getUpgradeCost(structure: any): number {
    return Math.floor(structure.cost * Math.pow(1.5, structure.level - 1));
  }

  private updateWaveInfo(): void {
    const waveInfo = document.getElementById('waveInfo');
    if (!waveInfo) return;

    // This would be updated with actual wave information
    const nextWaveTimer = document.getElementById('nextWaveTimer');
    const enemyCount = document.getElementById('enemyCount');
    const difficulty = document.getElementById('difficulty');

    if (nextWaveTimer) nextWaveTimer.textContent = '30s';
    if (enemyCount) enemyCount.textContent = '5';
    if (difficulty) difficulty.textContent = 'Easy';
  }

  private handleResize(): void {
    if (this.gameEngine) {
      // The game engine will handle canvas resizing
    }
  }

  private handleKeyDown(event: KeyboardEvent): void {
    switch (event.code) {
      case 'Space':
        event.preventDefault();
        this.togglePause();
        break;
      case 'Escape':
        event.preventDefault();
        this.clearSelection();
        break;
      case 'KeyR':
        if (event.ctrlKey) {
          event.preventDefault();
          this.restartGame();
        }
        break;
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    // Handle key releases if needed
  }

  private handleDefenseSelection(event: Event): void {
    const target = event.currentTarget as HTMLElement;
    const defenseType = target.dataset.type;
    
    // Clear previous selections
    document.querySelectorAll('.defense-item').forEach(item => {
      item.classList.remove('selected');
    });
    
    // Select this defense
    target.classList.add('selected');
    
    console.log(`Selected defense: ${defenseType}`);
    // This would integrate with the game engine to set the selected defense type
  }

  private handleCardSelection(event: Event): void {
    const target = event.currentTarget as HTMLElement;
    const cardId = target.dataset.cardId;
    
    console.log(`Selected card: ${cardId}`);
    // This would integrate with the game engine to select a card
  }

  private togglePause(): void {
    if (this.gameEngine) {
      // Toggle pause state
      console.log('Toggle pause');
    }
  }

  private toggleSpeed(): void {
    // Toggle game speed (1x, 2x, 4x)
    console.log('Toggle speed');
  }

  private startNextWave(): void {
    if (this.gameEngine) {
      this.gameEngine.startNextWave();
      this.showMessage('Wave started!', 'info');
    }
  }

  private handleCanvasClick(event: MouseEvent): void {
    if (!this.gameEngine) return;
    
    const canvas = this.canvas!;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Convert screen coordinates to grid coordinates
    const gridX = Math.floor(x / gameConfig.cellSize);
    const gridY = Math.floor(y / gameConfig.cellSize);
    
    if (this.selectedDefenseType) {
      // Try to place the defense structure
      console.log(`Attempting to place ${this.selectedDefenseType} at grid position (${gridX}, ${gridY})`);
      if (this.tryPlaceDefense(gridX, gridY)) {
        this.clearSelection();
      }
    } else {
      // Try to select an existing structure
      this.handleStructureClick(gridX, gridY);
    }
  }

  private handleStructureClick(gridX: number, gridY: number): void {
    if (!this.gameEngine) return;
    
    const structure = this.gameEngine.selectStructure({ x: gridX, y: gridY });
    if (structure) {
      this.showStructureInfo(structure);
      this.populateUpgradeList(structure);
    } else {
      this.clearStructureSelection();
    }
  }

  private showStructureInfo(structure: any): void {
    this.showMessage(`Selected: ${structure.type} (Level ${structure.level})`, 'info');
  }

  private clearStructureSelection(): void {
    this.populateUpgradeList();
  }
  
  private tryPlaceDefense(gridX: number, gridY: number): boolean {
    if (!this.gameEngine || !this.selectedDefenseType) return false;
    
    // Get current game state
    const gameState = this.gameEngine.getGameState();
    
    // Check if player has enough money
    if (gameState.money < this.selectedDefenseCost) {
      this.showMessage('Not enough money!', 'error');
      return false;
    }
    
    // Check if position is valid (within bounds)
    if (gridX < 0 || gridX >= gameConfig.gridWidth || gridY < 0 || gridY >= gameConfig.gridHeight) {
      this.showMessage('Invalid position!', 'error');
      return false;
    }
    
    // Check if cell is empty
    const cell = gameState.grid[gridY]?.[gridX];
    if (!cell || cell.structure || cell.type !== CellType.EMPTY) {
      this.showMessage('Cannot place here!', 'error');
      return false;
    }
    
    // Place the defense structure
    try {
      const success = this.gameEngine.placeDefense(this.selectedDefenseType, { x: gridX, y: gridY }, this.selectedDefenseCost);
      if (success) {
        this.showMessage(`${this.selectedDefenseType} placed!`, 'success');
        this.updateGameUI();
        return true;
      } else {
        this.showMessage('Failed to place defense!', 'error');
        return false;
      }
    } catch (error) {
      this.showMessage('Failed to place defense!', 'error');
      return false;
    }
  }
  
  private showMessage(message: string, type: 'success' | 'error' | 'info'): void {
    // Create or update message display
    let messageDiv = document.getElementById('gameMessage');
    if (!messageDiv) {
      messageDiv = document.createElement('div');
      messageDiv.id = 'gameMessage';
      messageDiv.className = 'game-message';
      document.body.appendChild(messageDiv);
    }
    
    messageDiv.textContent = message;
    messageDiv.className = `game-message ${type}`;
    messageDiv.style.display = 'block';
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      if (messageDiv) {
        messageDiv.style.display = 'none';
      }
    }, 3000);
  }

  private restartGame(): void {
    if (confirm('Are you sure you want to restart the game?')) {
      location.reload();
    }
  }

  private startGame(): void {
    if (this.gameEngine) {
      this.gameEngine.start();
      this.isInitialized = true;
      console.log('Last Bastion game started!');
    }
  }

  private updateLoadingProgress(progress: number, message: string): void {
    const progressBar = document.querySelector('.loading-progress') as HTMLElement;
    const loadingText = document.querySelector('.loading-text') as HTMLElement;
    
    if (progressBar) {
      progressBar.style.width = `${progress}%`;
    }
    
    if (loadingText) {
      loadingText.textContent = message;
    }
  }

  private hideLoadingScreen(): void {
    const loadingScreen = document.getElementById('loadingScreen');
    const gameContainer = document.getElementById('gameContainer');
    
    if (loadingScreen) {
      loadingScreen.style.display = 'none';
    }
    
    if (gameContainer) {
      gameContainer.style.display = 'flex';
    }
  }

  private showError(message: string): void {
    const loadingText = document.querySelector('.loading-text') as HTMLElement;
    if (loadingText) {
      loadingText.textContent = `ERROR: ${message}`;
      loadingText.style.color = '#ff4444';
    }
  }

  // Public methods for external access
  public getGameEngine(): GameEngine | null {
    return this.gameEngine;
  }

  public isGameInitialized(): boolean {
    return this.isInitialized;
  }

  private updateGameUI(): void {
    if (!this.gameEngine) return;
    
    const gameState = this.gameEngine.getGameState();
    
    // Update money display
    const moneyElement = document.getElementById('money');
    if (moneyElement) {
      moneyElement.textContent = gameState.money.toString();
    }
    
    // Update health display
    const healthElement = document.getElementById('health');
    if (healthElement) {
      healthElement.textContent = gameState.health.toString();
    }
    
    // Update wave display
    const waveElement = document.getElementById('wave');
    if (waveElement) {
      waveElement.textContent = gameState.wave.number.toString();
    }
    
    // Update timer display
    const timerElement = document.getElementById('timer');
    if (timerElement) {
      if (gameState.gamePhase === GamePhase.PREPARATION) {
        timerElement.textContent = `${Math.ceil(gameState.timeUntilNextWave)}s`;
      } else {
        timerElement.textContent = 'ACTIVE';
      }
    }
  }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
  console.log('Initializing Last Bastion...');
  
  // Add game lore to the page
  document.title = 'Last Bastion - Defend Humanity\'s Last Stand';
  
  // Create and start the game
  const game = new LastBastionGame();
  
  // Make game accessible globally for debugging
  (window as any).lastBastionGame = game;
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    // Pause game when tab is not visible
    console.log('Game paused - tab not visible');
  } else {
    // Resume game when tab becomes visible
    console.log('Game resumed - tab visible');
  }
});

// Handle beforeunload for save game prompt
window.addEventListener('beforeunload', (event) => {
  const game = (window as any).lastBastionGame as LastBastionGame;
  if (game && game.isGameInitialized()) {
    event.preventDefault();
    event.returnValue = 'Are you sure you want to leave? Your progress may be lost.';
    return event.returnValue;
  }
});