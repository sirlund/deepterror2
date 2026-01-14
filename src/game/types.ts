export interface Point {
  x: number;
  y: number;
}

export interface NodeData {
  id: string;
  x: number;
  y: number;
  requiredConnections: number;
}

export interface ConnectionData {
  id: string;
  nodeA: string;
  nodeB: string;
}

export interface LevelData {
  id: string;
  name: string;
  nodes: NodeData[];
  allowedConnections?: ConnectionData[]; // If specified, only these connections are valid
}

export interface GameState {
  currentLevel: number;
  completedLevels: number[];
}
