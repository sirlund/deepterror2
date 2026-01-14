import type { GameNode } from './Node';
import type { Point } from './types';

export class Connection {
  readonly id: string;
  readonly nodeA: GameNode;
  readonly nodeB: GameNode;

  constructor(nodeA: GameNode, nodeB: GameNode) {
    // Ensure consistent ordering for ID
    const [first, second] = nodeA.id < nodeB.id ? [nodeA, nodeB] : [nodeB, nodeA];
    this.id = `${first.id}-${second.id}`;
    this.nodeA = first;
    this.nodeB = second;
  }

  get startPoint(): Point {
    return { x: this.nodeA.x, y: this.nodeA.y };
  }

  get endPoint(): Point {
    return { x: this.nodeB.x, y: this.nodeB.y };
  }

  hasNode(node: GameNode): boolean {
    return this.nodeA.id === node.id || this.nodeB.id === node.id;
  }

  connects(nodeA: GameNode, nodeB: GameNode): boolean {
    return (
      (this.nodeA.id === nodeA.id && this.nodeB.id === nodeB.id) ||
      (this.nodeA.id === nodeB.id && this.nodeB.id === nodeA.id)
    );
  }
}
