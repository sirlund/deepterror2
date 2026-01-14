import type { Point, NodeData } from './types';

export class GameNode implements Point {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly requiredConnections: number;
  currentConnections: number = 0;

  constructor(data: NodeData) {
    this.id = data.id;
    this.x = data.x;
    this.y = data.y;
    this.requiredConnections = data.requiredConnections;
  }

  get isSatisfied(): boolean {
    return this.currentConnections === this.requiredConnections;
  }

  get canAcceptMore(): boolean {
    return this.currentConnections < this.requiredConnections;
  }

  addConnection(): void {
    this.currentConnections++;
  }

  removeConnection(): void {
    if (this.currentConnections > 0) {
      this.currentConnections--;
    }
  }

  reset(): void {
    this.currentConnections = 0;
  }
}
