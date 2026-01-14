import { GameNode } from './Node';
import { Connection } from './Connection';
import type { LevelData, Point } from './types';
import { segmentsIntersect } from '../utils/geometry';

export class Puzzle {
  readonly nodes: Map<string, GameNode> = new Map();
  readonly connections: Map<string, Connection> = new Map();
  private history: string[][] = []; // Stack of connection IDs for undo

  constructor(level: LevelData) {
    for (const nodeData of level.nodes) {
      this.nodes.set(nodeData.id, new GameNode(nodeData));
    }
    // Save initial empty state
    this.history.push([]);
  }

  getNode(id: string): GameNode | undefined {
    return this.nodes.get(id);
  }

  getNodeAt(point: Point, radius: number): GameNode | undefined {
    for (const node of this.nodes.values()) {
      const dx = point.x - node.x;
      const dy = point.y - node.y;
      if (Math.sqrt(dx * dx + dy * dy) <= radius) {
        return node;
      }
    }
    return undefined;
  }

  canConnect(nodeA: GameNode, nodeB: GameNode): boolean {
    if (nodeA.id === nodeB.id) return false;
    if (!nodeA.canAcceptMore || !nodeB.canAcceptMore) return false;

    // Check if already connected
    const potentialId = this.getConnectionId(nodeA, nodeB);
    if (this.connections.has(potentialId)) return false;

    // Check for line intersections with existing connections
    const newStart: Point = { x: nodeA.x, y: nodeA.y };
    const newEnd: Point = { x: nodeB.x, y: nodeB.y };

    for (const conn of this.connections.values()) {
      if (segmentsIntersect(newStart, newEnd, conn.startPoint, conn.endPoint)) {
        return false;
      }
    }

    return true;
  }

  connect(nodeA: GameNode, nodeB: GameNode): boolean {
    if (!this.canConnect(nodeA, nodeB)) return false;

    const connection = new Connection(nodeA, nodeB);
    this.connections.set(connection.id, connection);
    nodeA.addConnection();
    nodeB.addConnection();

    // Save state for undo
    this.history.push([...this.connections.keys()]);

    return true;
  }

  disconnect(connection: Connection): void {
    if (!this.connections.has(connection.id)) return;

    this.connections.delete(connection.id);
    connection.nodeA.removeConnection();
    connection.nodeB.removeConnection();

    // Save state for undo
    this.history.push([...this.connections.keys()]);
  }

  getConnectionBetween(nodeA: GameNode, nodeB: GameNode): Connection | undefined {
    const id = this.getConnectionId(nodeA, nodeB);
    return this.connections.get(id);
  }

  private getConnectionId(nodeA: GameNode, nodeB: GameNode): string {
    const [first, second] = nodeA.id < nodeB.id ? [nodeA, nodeB] : [nodeB, nodeA];
    return `${first.id}-${second.id}`;
  }

  undo(): boolean {
    if (this.history.length <= 1) {
      // Already at initial state, nothing to undo
      return false;
    }

    this.history.pop(); // Remove current state
    const previousState = this.history[this.history.length - 1];

    // Reset all nodes
    for (const node of this.nodes.values()) {
      node.reset();
    }

    // Clear connections
    this.connections.clear();

    // Restore previous connections
    if (previousState) {
      for (const connId of previousState) {
        const [nodeAId, nodeBId] = connId.split('-');
        const nodeA = this.nodes.get(nodeAId);
        const nodeB = this.nodes.get(nodeBId);
        if (nodeA && nodeB) {
          const connection = new Connection(nodeA, nodeB);
          this.connections.set(connection.id, connection);
          nodeA.addConnection();
          nodeB.addConnection();
        }
      }
    }

    return true;
  }

  reset(): void {
    this.connections.clear();
    for (const node of this.nodes.values()) {
      node.reset();
    }
    // Reset history with initial empty state
    this.history = [[]];
  }

  get isComplete(): boolean {
    for (const node of this.nodes.values()) {
      if (!node.isSatisfied) return false;
    }
    return true;
  }

  get progress(): { completed: number; total: number } {
    let completed = 0;
    let total = 0;
    for (const node of this.nodes.values()) {
      total += node.requiredConnections;
      completed += Math.min(node.currentConnections, node.requiredConnections);
    }
    return { completed: completed / 2, total: total / 2 }; // Divide by 2 since each connection counts for 2 nodes
  }
}
