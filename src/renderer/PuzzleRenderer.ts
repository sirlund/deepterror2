import type { Canvas } from './Canvas';
import type { Puzzle } from '../game/Puzzle';
import type { GameNode } from '../game/Node';
import type { Connection } from '../game/Connection';
import type { Point } from '../game/types';

const COLORS = {
  primary: '#00e5a0',
  primaryDim: 'rgba(0, 229, 160, 0.3)',
  primaryGlow: 'rgba(0, 229, 160, 0.5)',
  background: '#0a0a0a',
  satisfied: '#00e5a0',
  unsatisfied: 'rgba(0, 229, 160, 0.6)',
  selected: '#ffffff',
  invalid: '#ff4444',
};

const ANIMATION = {
  scaleSelected: 1.3,
  scaleTarget: 1.2,
  scaleNormal: 1.0,
  rotationSpeed: 0.02, // radians per frame
};

export class PuzzleRenderer {
  private canvas: Canvas;
  private nodeRadius: number = 30;
  private selectedNode: GameNode | null = null;
  private hoveredNode: GameNode | null = null;
  private invalidConnection: boolean = false;
  private dragPosition: Point | null = null;
  private isDragging: boolean = false;

  // Animation state
  private nodeScales: Map<string, number> = new Map();
  private nodeRotations: Map<string, number> = new Map();
  private targetRotations: Map<string, number> = new Map();

  constructor(canvas: Canvas) {
    this.canvas = canvas;
  }

  setSelectedNode(node: GameNode | null): void {
    this.selectedNode = node;
  }

  setHoveredNode(node: GameNode | null): void {
    this.hoveredNode = node;
  }

  setInvalidConnection(invalid: boolean): void {
    this.invalidConnection = invalid;
  }

  setDragPosition(pos: Point | null): void {
    this.dragPosition = pos;
  }

  setIsDragging(dragging: boolean): void {
    this.isDragging = dragging;
  }

  getNodeRadius(): number {
    return this.nodeRadius;
  }

  // Called when a node becomes satisfied - trigger rotation
  onNodeSatisfied(nodeId: string): void {
    const currentRotation = this.nodeRotations.get(nodeId) || 0;
    // Rotate by 60 degrees (one hexagon corner)
    this.targetRotations.set(nodeId, currentRotation + Math.PI / 3);
  }

  // Called when a node becomes unsatisfied - reverse rotation
  onNodeUnsatisfied(nodeId: string): void {
    const currentRotation = this.nodeRotations.get(nodeId) || 0;
    // Rotate back by 60 degrees (one hexagon corner)
    this.targetRotations.set(nodeId, currentRotation - Math.PI / 3);
  }

  // Update animations - call this in the game loop
  updateAnimations(puzzle: Puzzle): boolean {
    let needsRedraw = false;

    for (const node of puzzle.nodes.values()) {
      // Update scales
      let targetScale = ANIMATION.scaleNormal;
      if (this.selectedNode?.id === node.id) {
        targetScale = ANIMATION.scaleSelected;
      } else if (this.isDragging && this.hoveredNode?.id === node.id && this.selectedNode !== node) {
        targetScale = ANIMATION.scaleTarget;
      }

      const currentScale = this.nodeScales.get(node.id) || ANIMATION.scaleNormal;
      if (Math.abs(currentScale - targetScale) > 0.01) {
        const newScale = currentScale + (targetScale - currentScale) * 0.2;
        this.nodeScales.set(node.id, newScale);
        needsRedraw = true;
      }

      // Update rotations
      const currentRotation = this.nodeRotations.get(node.id) || 0;
      const targetRotation = this.targetRotations.get(node.id) || 0;
      if (Math.abs(currentRotation - targetRotation) > 0.01) {
        const diff = targetRotation - currentRotation;
        const newRotation = currentRotation + diff * 0.15;
        this.nodeRotations.set(node.id, newRotation);
        needsRedraw = true;
      }
    }

    return needsRedraw;
  }

  render(puzzle: Puzzle): void {
    this.canvas.clear();

    // Draw background pattern (subtle)
    this.drawBackgroundPattern();

    // Draw connections
    for (const connection of puzzle.connections.values()) {
      this.drawConnection(connection);
    }

    // Draw drag line from selected node to current drag position
    if (this.isDragging && this.selectedNode && this.dragPosition) {
      this.drawDragLine();
    }

    // Draw nodes (draw selected node last so it's on top)
    const nodesToDraw = [...puzzle.nodes.values()];
    // Sort: selected node should be drawn last
    nodesToDraw.sort((a, b) => {
      if (a.id === this.selectedNode?.id) return 1;
      if (b.id === this.selectedNode?.id) return -1;
      return 0;
    });

    for (const node of nodesToDraw) {
      this.drawNode(node, puzzle);
    }
  }

  private drawBackgroundPattern(): void {
    const { ctx, width, height } = this.canvas;

    // Subtle radial gradient
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 2
    );
    gradient.addColorStop(0, 'rgba(0, 229, 160, 0.03)');
    gradient.addColorStop(1, 'transparent');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  }

  private getHexagonPoints(center: Point, radius: number, rotation: number = 0): Point[] {
    const points: Point[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2 + rotation;
      points.push({
        x: center.x + radius * Math.cos(angle),
        y: center.y + radius * Math.sin(angle)
      });
    }
    return points;
  }

  private drawNode(node: GameNode, puzzle: Puzzle): void {
    const { ctx } = this.canvas;
    const x = this.canvas.toCanvasX(node.x);
    const y = this.canvas.toCanvasY(node.y);
    const isSelected = this.selectedNode?.id === node.id;
    const isHovered = this.hoveredNode?.id === node.id;
    const canConnect = this.selectedNode &&
                       this.selectedNode !== node &&
                       puzzle.canConnect(this.selectedNode, node);

    // Get animation values
    const scale = this.nodeScales.get(node.id) || ANIMATION.scaleNormal;
    const rotation = this.nodeRotations.get(node.id) || 0;
    const scaledRadius = this.nodeRadius * scale;

    // Glow effect for satisfied, selected, or target nodes
    if (node.isSatisfied || isSelected || (this.isDragging && isHovered && canConnect)) {
      ctx.shadowColor = isSelected ? COLORS.selected : COLORS.primaryGlow;
      ctx.shadowBlur = isSelected ? 30 : 20;
    }

    // Draw hexagon with rotation
    const points = this.getHexagonPoints({ x, y }, scaledRadius, rotation);

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();

    // Fill
    if (node.isSatisfied) {
      ctx.fillStyle = COLORS.primaryDim;
    } else {
      ctx.fillStyle = 'rgba(10, 10, 10, 0.9)';
    }
    ctx.fill();

    // Stroke
    ctx.lineWidth = isSelected ? 3 : 2;
    if (isSelected) {
      ctx.strokeStyle = COLORS.selected;
    } else if (this.isDragging && isHovered && canConnect) {
      ctx.strokeStyle = COLORS.primary;
      ctx.lineWidth = 3;
    } else if (this.isDragging && isHovered && this.selectedNode && !canConnect) {
      ctx.strokeStyle = COLORS.invalid;
    } else if (node.isSatisfied) {
      ctx.strokeStyle = COLORS.satisfied;
    } else {
      ctx.strokeStyle = COLORS.unsatisfied;
    }
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Draw connection count indicators (stripes) - independent of hexagon rotation
    this.drawConnectionIndicators(x, y, node, scale);
  }

  private drawConnectionIndicators(x: number, y: number, node: GameNode, scale: number): void {
    const { ctx } = this.canvas;
    const total = node.requiredConnections;
    const current = node.currentConnections;
    const stripeWidth = 3 * scale;
    const stripeHeight = 12 * scale;
    const gap = 5 * scale;
    const totalWidth = total * stripeWidth + (total - 1) * gap;
    const startX = x - totalWidth / 2;

    for (let i = 0; i < total; i++) {
      const sx = startX + i * (stripeWidth + gap);
      const isFilled = i < current;

      ctx.fillStyle = isFilled ? COLORS.primary : COLORS.primaryDim;
      ctx.fillRect(sx, y - stripeHeight / 2, stripeWidth, stripeHeight);
    }
  }

  private drawConnection(connection: Connection): void {
    const { ctx } = this.canvas;
    const x1 = this.canvas.toCanvasX(connection.nodeA.x);
    const y1 = this.canvas.toCanvasY(connection.nodeA.y);
    const x2 = this.canvas.toCanvasX(connection.nodeB.x);
    const y2 = this.canvas.toCanvasY(connection.nodeB.y);

    // Get node scales for proper edge calculation
    const scaleA = this.nodeScales.get(connection.nodeA.id) || 1;
    const scaleB = this.nodeScales.get(connection.nodeB.id) || 1;
    const radiusA = this.nodeRadius * scaleA;
    const radiusB = this.nodeRadius * scaleB;

    // Calculate shortened line that stops at hexagon edges
    const dx = x2 - x1;
    const dy = y2 - y1;
    const length = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / length;
    const uy = dy / length;

    // Start and end points at hexagon edges
    const startX = x1 + ux * radiusA;
    const startY = y1 + uy * radiusA;
    const endX = x2 - ux * radiusB;
    const endY = y2 - uy * radiusB;

    // Glow effect
    ctx.shadowColor = COLORS.primaryGlow;
    ctx.shadowBlur = 10;

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = COLORS.primary;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.shadowBlur = 0;
  }

  private drawDragLine(): void {
    if (!this.selectedNode || !this.dragPosition) return;

    const { ctx } = this.canvas;
    const centerX = this.canvas.toCanvasX(this.selectedNode.x);
    const centerY = this.canvas.toCanvasY(this.selectedNode.y);
    const targetX = this.dragPosition.x;
    const targetY = this.dragPosition.y;

    // Calculate start point at hexagon edge
    const scale = this.nodeScales.get(this.selectedNode.id) || 1;
    const radius = this.nodeRadius * scale;
    const dx = targetX - centerX;
    const dy = targetY - centerY;
    const length = Math.sqrt(dx * dx + dy * dy);

    // Only draw if drag is outside the node
    if (length <= radius) return;

    const ux = dx / length;
    const uy = dy / length;
    const startX = centerX + ux * radius;
    const startY = centerY + uy * radius;

    // Calculate end point (at target node edge if hovering)
    let endX = targetX;
    let endY = targetY;
    if (this.hoveredNode && this.hoveredNode !== this.selectedNode) {
      const hoverCenterX = this.canvas.toCanvasX(this.hoveredNode.x);
      const hoverCenterY = this.canvas.toCanvasY(this.hoveredNode.y);
      const hoverScale = this.nodeScales.get(this.hoveredNode.id) || 1;
      const hoverRadius = this.nodeRadius * hoverScale;
      endX = hoverCenterX - ux * hoverRadius;
      endY = hoverCenterY - uy * hoverRadius;
    }

    // Determine line color based on target
    let lineColor = COLORS.primaryDim;
    if (this.hoveredNode && this.hoveredNode !== this.selectedNode) {
      lineColor = this.invalidConnection ? COLORS.invalid : COLORS.primary;
    }

    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Get node at canvas coordinates
  getNodeAtPosition(puzzle: Puzzle, canvasX: number, canvasY: number): GameNode | undefined {
    const normalizedX = this.canvas.toNormalizedX(canvasX);
    const normalizedY = this.canvas.toNormalizedY(canvasY);

    // Convert nodeRadius to normalized space (approximate)
    const normalizedRadius = this.nodeRadius / (this.canvas.width - 120);

    for (const node of puzzle.nodes.values()) {
      const scale = this.nodeScales.get(node.id) || 1;
      const dx = normalizedX - node.x;
      const dy = normalizedY - node.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= normalizedRadius * 1.5 * scale) {
        return node;
      }
    }

    return undefined;
  }

  // Reset animations (for level changes)
  resetAnimations(): void {
    this.nodeScales.clear();
    this.nodeRotations.clear();
    this.targetRotations.clear();
  }
}
