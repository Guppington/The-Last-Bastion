import { Position, GridCell, CellType, PathfindingNode } from '../types/game';
import { GridManager } from './GridManager';

export class PathfindingSystem {
  private gridManager: GridManager;

  constructor(gridManager: GridManager) {
    this.gridManager = gridManager;
  }

  public findPath(grid: GridCell[][], start: Position, goal: Position, canFly: boolean = false): Position[] {
    const openSet: PathfindingNode[] = [];
    const closedSet = new Set<string>();
    const nodes = new Map<string, PathfindingNode>();

    const startNode: PathfindingNode = {
      position: start,
      gCost: 0,
      hCost: this.calculateHeuristic(start, goal),
      fCost: 0,
      walkable: true
    };
    startNode.fCost = startNode.gCost + startNode.hCost;

    openSet.push(startNode);
    nodes.set(this.getNodeKey(start), startNode);

    while (openSet.length > 0) {
      // Find node with lowest fCost
      let currentNode = openSet[0];
      let currentIndex = 0;

      for (let i = 1; i < openSet.length; i++) {
        if (openSet[i].fCost < currentNode.fCost || 
           (openSet[i].fCost === currentNode.fCost && openSet[i].hCost < currentNode.hCost)) {
          currentNode = openSet[i];
          currentIndex = i;
        }
      }

      openSet.splice(currentIndex, 1);
      closedSet.add(this.getNodeKey(currentNode.position));

      // Check if we reached the goal
      if (currentNode.position.x === goal.x && currentNode.position.y === goal.y) {
        return this.reconstructPath(currentNode);
      }

      // Check all neighbors
      const neighbors = this.getNeighbors(currentNode.position, grid, canFly);

      for (const neighborPos of neighbors) {
        const neighborKey = this.getNodeKey(neighborPos);

        if (closedSet.has(neighborKey)) {
          continue;
        }

        const movementCost = this.getMovementCost(currentNode.position, neighborPos, grid);
        const tentativeGCost = currentNode.gCost + movementCost;

        let neighborNode = nodes.get(neighborKey);

        if (!neighborNode) {
          neighborNode = {
            position: neighborPos,
            gCost: tentativeGCost,
            hCost: this.calculateHeuristic(neighborPos, goal),
            fCost: 0,
            parent: currentNode,
            walkable: this.isWalkable(neighborPos, grid, canFly)
          };
          neighborNode.fCost = neighborNode.gCost + neighborNode.hCost;
          nodes.set(neighborKey, neighborNode);
          openSet.push(neighborNode);
        } else if (tentativeGCost < neighborNode.gCost) {
          neighborNode.gCost = tentativeGCost;
          neighborNode.fCost = neighborNode.gCost + neighborNode.hCost;
          neighborNode.parent = currentNode;

          if (!openSet.includes(neighborNode)) {
            openSet.push(neighborNode);
          }
        }
      }
    }

    // No path found
    return [];
  }

  public findPathToClosestBase(grid: GridCell[][], start: Position, canFly: boolean = false): Position[] {
    const basePositions = this.findBasePositions(grid);
    
    if (basePositions.length === 0) {
      return [];
    }

    let shortestPath: Position[] = [];
    let shortestDistance = Infinity;

    for (const basePos of basePositions) {
      const path = this.findPath(grid, start, basePos, canFly);
      if (path.length > 0 && path.length < shortestDistance) {
        shortestPath = path;
        shortestDistance = path.length;
      }
    }

    return shortestPath;
  }

  public findAlternativePath(grid: GridCell[][], start: Position, blockedPositions: Position[], canFly: boolean = false): Position[] {
    // Create a temporary grid with blocked positions marked as unwalkable
    const tempGrid = this.createTempGrid(grid, blockedPositions);
    return this.findPathToClosestBase(tempGrid, start, canFly);
  }

  public calculateFlowField(grid: GridCell[][], goals: Position[]): Map<string, Position> {
    const flowField = new Map<string, Position>();
    const distances = new Map<string, number>();
    const queue: Position[] = [...goals];

    // Initialize goal positions
    goals.forEach(goal => {
      const key = this.getNodeKey(goal);
      distances.set(key, 0);
    });

    // BFS to calculate distances
    while (queue.length > 0) {
      const current = queue.shift()!;
      const currentKey = this.getNodeKey(current);
      const currentDistance = distances.get(currentKey)!;

      const neighbors = this.getNeighbors(current, grid, false);

      for (const neighbor of neighbors) {
        const neighborKey = this.getNodeKey(neighbor);
        
        if (!distances.has(neighborKey) && this.isWalkable(neighbor, grid, false)) {
          distances.set(neighborKey, currentDistance + 1);
          queue.push(neighbor);
        }
      }
    }

    // Calculate flow directions
    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        const pos = { x, y };
        const key = this.getNodeKey(pos);
        
        if (!this.isWalkable(pos, grid, false)) {
          continue;
        }

        let bestDirection: Position | null = null;
        let bestDistance = distances.get(key) || Infinity;

        const neighbors = this.getNeighbors(pos, grid, false);
        
        for (const neighbor of neighbors) {
          const neighborKey = this.getNodeKey(neighbor);
          const neighborDistance = distances.get(neighborKey) || Infinity;
          
          if (neighborDistance < bestDistance) {
            bestDistance = neighborDistance;
            bestDirection = {
              x: neighbor.x - pos.x,
              y: neighbor.y - pos.y
            };
          }
        }

        if (bestDirection) {
          flowField.set(key, bestDirection);
        }
      }
    }

    return flowField;
  }

  private getNeighbors(pos: Position, grid: GridCell[][], canFly: boolean): Position[] {
    const neighbors: Position[] = [];
    const directions = [
      { x: -1, y: 0 },  // Left
      { x: 1, y: 0 },   // Right
      { x: 0, y: -1 },  // Up
      { x: 0, y: 1 },   // Down
    ];

    // Add diagonal movement for flying units
    if (canFly) {
      directions.push(
        { x: -1, y: -1 }, // Up-Left
        { x: 1, y: -1 },  // Up-Right
        { x: -1, y: 1 },  // Down-Left
        { x: 1, y: 1 }    // Down-Right
      );
    }

    for (const dir of directions) {
      const newPos = {
        x: pos.x + dir.x,
        y: pos.y + dir.y
      };

      if (this.isValidPosition(newPos, grid)) {
        neighbors.push(newPos);
      }
    }

    return neighbors;
  }

  private isValidPosition(pos: Position, grid: GridCell[][]): boolean {
    return pos.x >= 0 && pos.x < grid[0].length &&
           pos.y >= 0 && pos.y < grid.length;
  }

  private isWalkable(pos: Position, grid: GridCell[][], canFly: boolean): boolean {
    if (!this.isValidPosition(pos, grid)) {
      return false;
    }

    const cell = grid[pos.y][pos.x];

    // Flying units can pass over most obstacles
    if (canFly) {
      return cell.type !== CellType.STRUCTURE || !cell.structure;
    }

    // Ground units need clear paths
    return cell.type === CellType.EMPTY || 
           cell.type === CellType.PATH || 
           cell.type === CellType.BASE ||
           (cell.type === CellType.SPAWN && !cell.structure);
  }

  private getMovementCost(from: Position, to: Position, grid: GridCell[][]): number {
    const cell = grid[to.y][to.x];
    let baseCost = 1;

    // Diagonal movement costs more
    if (Math.abs(from.x - to.x) + Math.abs(from.y - to.y) > 1) {
      baseCost = 1.4;
    }

    // Different terrain costs
    switch (cell.type) {
      case CellType.PATH:
        return baseCost * 0.8; // Paths are easier to traverse
      case CellType.EMPTY:
        return baseCost;
      case CellType.BASE:
        return baseCost * 0.5; // Easy to reach base
      default:
        return baseCost;
    }
  }

  private calculateHeuristic(from: Position, to: Position): number {
    // Manhattan distance with diagonal movement consideration
    const dx = Math.abs(from.x - to.x);
    const dy = Math.abs(from.y - to.y);
    return Math.max(dx, dy) + (Math.sqrt(2) - 1) * Math.min(dx, dy);
  }

  private reconstructPath(node: PathfindingNode): Position[] {
    const path: Position[] = [];
    let current: PathfindingNode | undefined = node;

    while (current) {
      path.unshift(current.position);
      current = current.parent;
    }

    return path;
  }

  private getNodeKey(pos: Position): string {
    return `${pos.x},${pos.y}`;
  }

  private findBasePositions(grid: GridCell[][]): Position[] {
    const bases: Position[] = [];

    for (let y = 0; y < grid.length; y++) {
      for (let x = 0; x < grid[y].length; x++) {
        if (grid[y][x].type === CellType.BASE) {
          bases.push({ x, y });
        }
      }
    }

    return bases;
  }

  private createTempGrid(grid: GridCell[][], blockedPositions: Position[]): GridCell[][] {
    const tempGrid: GridCell[][] = grid.map(row => 
      row.map(cell => ({ ...cell }))
    );

    blockedPositions.forEach(pos => {
      if (this.isValidPosition(pos, tempGrid)) {
        tempGrid[pos.y][pos.x].type = CellType.STRUCTURE;
      }
    });

    return tempGrid;
  }

  public getPathLength(path: Position[]): number {
    if (path.length < 2) return 0;

    let length = 0;
    for (let i = 1; i < path.length; i++) {
      const prev = path[i - 1];
      const curr = path[i];
      
      // Calculate distance between consecutive points
      const dx = Math.abs(curr.x - prev.x);
      const dy = Math.abs(curr.y - prev.y);
      
      if (dx === 1 && dy === 1) {
        length += Math.sqrt(2); // Diagonal movement
      } else {
        length += 1; // Orthogonal movement
      }
    }

    return length;
  }

  public smoothPath(path: Position[], grid: GridCell[][], canFly: boolean = false): Position[] {
    if (path.length < 3) return path;

    const smoothedPath: Position[] = [path[0]];
    let currentIndex = 0;

    while (currentIndex < path.length - 1) {
      let farthestIndex = currentIndex + 1;

      // Find the farthest point we can reach in a straight line
      for (let i = currentIndex + 2; i < path.length; i++) {
        if (this.hasLineOfSight(path[currentIndex], path[i], grid, canFly)) {
          farthestIndex = i;
        } else {
          break;
        }
      }

      smoothedPath.push(path[farthestIndex]);
      currentIndex = farthestIndex;
    }

    return smoothedPath;
  }

  private hasLineOfSight(from: Position, to: Position, grid: GridCell[][], canFly: boolean): boolean {
    const dx = Math.abs(to.x - from.x);
    const dy = Math.abs(to.y - from.y);
    const steps = Math.max(dx, dy);

    if (steps === 0) return true;

    const stepX = (to.x - from.x) / steps;
    const stepY = (to.y - from.y) / steps;

    for (let i = 1; i < steps; i++) {
      const checkPos = {
        x: Math.round(from.x + stepX * i),
        y: Math.round(from.y + stepY * i)
      };

      if (!this.isWalkable(checkPos, grid, canFly)) {
        return false;
      }
    }

    return true;
  }
}