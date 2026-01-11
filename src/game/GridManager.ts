import { GridCell, CellType, Position, GameConfig } from '../types/game';

export class GridManager {
  private config: GameConfig;

  constructor(config: GameConfig) {
    this.config = config;
  }

  public initializeGrid(): GridCell[][] {
    const grid: GridCell[][] = [];
    
    for (let y = 0; y < this.config.gridHeight; y++) {
      grid[y] = [];
      for (let x = 0; x < this.config.gridWidth; x++) {
        grid[y][x] = {
          x,
          y,
          type: this.determineCellType(x, y),
          isPath: false,
          pathDistance: Infinity
        };
      }
    }
    
    // Generate paths from spawn points to base
    this.generatePaths(grid);
    
    return grid;
  }

  private determineCellType(x: number, y: number): CellType {
    // Base is in the center-bottom area
    const baseX = Math.floor(this.config.gridWidth / 2);
    const baseY = this.config.gridHeight - 2;
    
    if (x >= baseX - 1 && x <= baseX + 1 && y >= baseY - 1 && y <= baseY) {
      return CellType.BASE;
    }
    
    // Spawn points are at the top
    if (y === 0 && (x === 0 || x === this.config.gridWidth - 1 || x === Math.floor(this.config.gridWidth / 2))) {
      return CellType.SPAWN;
    }
    
    return CellType.EMPTY;
  }

  private generatePaths(grid: GridCell[][]): void {
    const spawnPoints = this.getSpawnPoints(grid);
    const basePoints = this.getBasePoints(grid);
    
    // Create main paths from each spawn point to base
    spawnPoints.forEach((spawn, index) => {
      const basePath = this.createPath(grid, spawn, basePoints[0], index);
      this.markPathCells(grid, basePath);
    });
    
    // Calculate path distances for AI pathfinding
    this.calculatePathDistances(grid, basePoints[0]);
  }

  private getSpawnPoints(grid: GridCell[][]): Position[] {
    const spawns: Position[] = [];
    
    for (let x = 0; x < this.config.gridWidth; x++) {
      for (let y = 0; y < this.config.gridHeight; y++) {
        if (grid[y][x].type === CellType.SPAWN) {
          spawns.push({ x, y });
        }
      }
    }
    
    return spawns;
  }

  private getBasePoints(grid: GridCell[][]): Position[] {
    const bases: Position[] = [];
    
    for (let x = 0; x < this.config.gridWidth; x++) {
      for (let y = 0; y < this.config.gridHeight; y++) {
        if (grid[y][x].type === CellType.BASE) {
          bases.push({ x, y });
        }
      }
    }
    
    return bases;
  }

  private createPath(grid: GridCell[][], start: Position, end: Position, pathIndex: number): Position[] {
    const path: Position[] = [];
    let current = { ...start };
    
    // Simple path generation - can be enhanced with more sophisticated algorithms
    while (current.x !== end.x || current.y !== end.y) {
      path.push({ ...current });
      
      // Move towards the target
      if (current.x < end.x) {
        current.x++;
      } else if (current.x > end.x) {
        current.x--;
      } else if (current.y < end.y) {
        current.y++;
      } else if (current.y > end.y) {
        current.y--;
      }
      
      // Add some variation to paths
      if (pathIndex > 0 && Math.random() < 0.3) {
        if (Math.random() < 0.5 && current.x > 0 && current.x < this.config.gridWidth - 1) {
          current.x += Math.random() < 0.5 ? -1 : 1;
        }
      }
      
      // Ensure we don't go out of bounds
      current.x = Math.max(0, Math.min(this.config.gridWidth - 1, current.x));
      current.y = Math.max(0, Math.min(this.config.gridHeight - 1, current.y));
    }
    
    path.push({ ...end });
    return path;
  }

  private markPathCells(grid: GridCell[][], path: Position[]): void {
    path.forEach(pos => {
      const cell = grid[pos.y][pos.x];
      if (cell.type === CellType.EMPTY) {
        cell.type = CellType.PATH;
      }
      cell.isPath = true;
    });
  }

  private calculatePathDistances(grid: GridCell[][], base: Position): void {
    // Use BFS to calculate distances from base
    const queue: Position[] = [base];
    const visited = new Set<string>();
    
    grid[base.y][base.x].pathDistance = 0;
    visited.add(`${base.x},${base.y}`);
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      const currentDistance = grid[current.y][current.x].pathDistance!;
      
      // Check all adjacent cells
      const neighbors = this.getNeighbors(current);
      
      neighbors.forEach(neighbor => {
        const key = `${neighbor.x},${neighbor.y}`;
        
        if (!visited.has(key) && this.isValidPosition(neighbor)) {
          const cell = grid[neighbor.y][neighbor.x];
          
          if (cell.isPath || cell.type === CellType.EMPTY) {
            cell.pathDistance = currentDistance + 1;
            visited.add(key);
            queue.push(neighbor);
          }
        }
      });
    }
  }

  private getNeighbors(pos: Position): Position[] {
    return [
      { x: pos.x - 1, y: pos.y },
      { x: pos.x + 1, y: pos.y },
      { x: pos.x, y: pos.y - 1 },
      { x: pos.x, y: pos.y + 1 }
    ];
  }

  private isValidPosition(pos: Position): boolean {
    return pos.x >= 0 && pos.x < this.config.gridWidth &&
           pos.y >= 0 && pos.y < this.config.gridHeight;
  }

  public canPlaceStructure(grid: GridCell[][], position: Position): boolean {
    if (!this.isValidPosition(position)) {
      return false;
    }
    
    const cell = grid[position.y][position.x];
    return cell.type === CellType.EMPTY && !cell.structure;
  }

  public placeStructure(grid: GridCell[][], position: Position, structure: any): boolean {
    if (!this.canPlaceStructure(grid, position)) {
      return false;
    }
    
    const cell = grid[position.y][position.x];
    cell.type = CellType.STRUCTURE;
    cell.structure = structure;
    
    return true;
  }

  public removeStructure(grid: GridCell[][], position: Position): boolean {
    if (!this.isValidPosition(position)) {
      return false;
    }
    
    const cell = grid[position.y][position.x];
    if (cell.structure) {
      cell.type = CellType.EMPTY;
      cell.structure = undefined;
      return true;
    }
    
    return false;
  }

  public render(ctx: CanvasRenderingContext2D, grid: GridCell[][], config: GameConfig, highlightValidPlacements: boolean = false): void {
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        const cell = grid[y][x];
        this.renderCell(ctx, cell, config, highlightValidPlacements);
      }
    }
    
    // Render grid lines
    this.renderGridLines(ctx, config);
  }

  private renderCell(ctx: CanvasRenderingContext2D, cell: GridCell, config: GameConfig, highlightValidPlacements: boolean = false): void {
    const x = cell.x * config.cellSize;
    const y = cell.y * config.cellSize;
    
    // Set cell background color based on type
    switch (cell.type) {
      case CellType.EMPTY:
        if (highlightValidPlacements) {
          ctx.fillStyle = 'rgba(40, 40, 60, 0.3)';
          ctx.fillRect(x, y, config.cellSize, config.cellSize);
          // Add green border for valid placement
          ctx.strokeStyle = 'rgba(76, 175, 80, 0.8)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 1, y + 1, config.cellSize - 2, config.cellSize - 2);
        } else {
          ctx.fillStyle = 'rgba(40, 40, 60, 0.3)';
          ctx.fillRect(x, y, config.cellSize, config.cellSize);
        }
        break;
      case CellType.PATH:
        ctx.fillStyle = 'rgba(100, 100, 120, 0.5)';
        ctx.fillRect(x, y, config.cellSize, config.cellSize);
        break;
      case CellType.BASE:
        ctx.fillStyle = 'rgba(255, 107, 53, 0.9)';
        ctx.fillRect(x, y, config.cellSize, config.cellSize);
        // Add pulsing effect for base
        const pulseAlpha = 0.3 + 0.3 * Math.sin(Date.now() * 0.003);
        ctx.fillStyle = `rgba(255, 107, 53, ${pulseAlpha})`;
        ctx.fillRect(x, y, config.cellSize, config.cellSize);
        break;
      case CellType.SPAWN:
        ctx.fillStyle = 'rgba(255, 50, 50, 0.6)';
        ctx.fillRect(x, y, config.cellSize, config.cellSize);
        break;
      case CellType.STRUCTURE:
        ctx.fillStyle = 'rgba(50, 150, 50, 0.4)';
        ctx.fillRect(x, y, config.cellSize, config.cellSize);
        break;
      default:
        ctx.fillStyle = 'rgba(40, 40, 60, 0.3)';
        ctx.fillRect(x, y, config.cellSize, config.cellSize);
        break;
    }
    
    // Add special indicators
    if (cell.type === CellType.BASE) {
      this.renderBaseIcon(ctx, x, y, config.cellSize);
    } else if (cell.type === CellType.SPAWN) {
      this.renderSpawnIcon(ctx, x, y, config.cellSize);
    }
  }

  private renderBaseIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    const centerX = x + size / 2;
    const centerY = y + size / 2;
    const radius = size * 0.3;
    
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Add fortress-like details
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - radius * 0.5, centerY - radius * 0.5);
    ctx.lineTo(centerX + radius * 0.5, centerY - radius * 0.5);
    ctx.moveTo(centerX, centerY - radius * 0.8);
    ctx.lineTo(centerX, centerY + radius * 0.3);
    ctx.stroke();
  }

  private renderSpawnIcon(ctx: CanvasRenderingContext2D, x: number, y: number, size: number): void {
    const centerX = x + size / 2;
    const centerY = y + size / 2;
    
    ctx.fillStyle = '#ff3232';
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - size * 0.3);
    ctx.lineTo(centerX - size * 0.2, centerY + size * 0.1);
    ctx.lineTo(centerX + size * 0.2, centerY + size * 0.1);
    ctx.closePath();
    ctx.fill();
    
    // Add warning stripes
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(x + 2, y + 2, size - 4, size - 4);
    ctx.setLineDash([]);
  }

  private renderGridLines(ctx: CanvasRenderingContext2D, config: GameConfig): void {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let x = 0; x <= config.gridWidth; x++) {
      const xPos = x * config.cellSize;
      ctx.beginPath();
      ctx.moveTo(xPos, 0);
      ctx.lineTo(xPos, config.gridHeight * config.cellSize);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= config.gridHeight; y++) {
      const yPos = y * config.cellSize;
      ctx.beginPath();
      ctx.moveTo(0, yPos);
      ctx.lineTo(config.gridWidth * config.cellSize, yPos);
      ctx.stroke();
    }
  }

  public getPathToBase(grid: GridCell[][], start: Position): Position[] {
    // A* pathfinding implementation
    const openSet: Position[] = [start];
    const cameFrom = new Map<string, Position>();
    const gScore = new Map<string, number>();
    const fScore = new Map<string, number>();
    
    const getKey = (pos: Position) => `${pos.x},${pos.y}`;
    const heuristic = (a: Position, b: Position) => 
      Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
    
    // Find base position
    let basePos: Position | null = null;
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x].type === CellType.BASE) {
          basePos = { x, y };
          break;
        }
      }
      if (basePos) break;
    }
    
    if (!basePos) return [];
    
    gScore.set(getKey(start), 0);
    fScore.set(getKey(start), heuristic(start, basePos));
    
    while (openSet.length > 0) {
      // Find node with lowest fScore
      let current = openSet[0];
      let currentIndex = 0;
      
      for (let i = 1; i < openSet.length; i++) {
        if ((fScore.get(getKey(openSet[i])) || Infinity) < 
            (fScore.get(getKey(current)) || Infinity)) {
          current = openSet[i];
          currentIndex = i;
        }
      }
      
      if (current.x === basePos.x && current.y === basePos.y) {
        // Reconstruct path
        const path: Position[] = [];
        let temp = current;
        
        while (temp) {
          path.unshift(temp);
          temp = cameFrom.get(getKey(temp))!;
        }
        
        return path;
      }
      
      openSet.splice(currentIndex, 1);
      
      const neighbors = this.getNeighbors(current);
      
      for (const neighbor of neighbors) {
        if (!this.isValidPosition(neighbor)) continue;
        
        const cell = grid[neighbor.y][neighbor.x];
        if (cell.type === CellType.STRUCTURE || (cell.structure && cell.type !== CellType.BASE)) continue;
        
        const tentativeGScore = (gScore.get(getKey(current)) || Infinity) + 1;
        
        if (tentativeGScore < (gScore.get(getKey(neighbor)) || Infinity)) {
          cameFrom.set(getKey(neighbor), current);
          gScore.set(getKey(neighbor), tentativeGScore);
          fScore.set(getKey(neighbor), tentativeGScore + heuristic(neighbor, basePos));
          
          if (!openSet.some(pos => pos.x === neighbor.x && pos.y === neighbor.y)) {
            openSet.push(neighbor);
          }
        }
      }
    }
    
    return []; // No path found
  }
}