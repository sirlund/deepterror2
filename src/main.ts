import './styles.css';
import { Canvas } from './renderer/Canvas';
import { PuzzleRenderer } from './renderer/PuzzleRenderer';
import { Puzzle } from './game/Puzzle';
import { levels } from './game/levels';
import type { GameNode } from './game/Node';

class Game {
  private canvas: Canvas;
  private renderer: PuzzleRenderer;
  private puzzle: Puzzle;
  private currentLevel: number = 0;
  private selectedNode: GameNode | null = null;
  private isDragging: boolean = false;
  private animationFrameId: number | null = null;

  // Track node satisfaction state to detect changes
  private previousSatisfied: Map<string, boolean> = new Map();

  // UI elements
  private btnHome: HTMLButtonElement;
  private btnUndo: HTMLButtonElement;
  private btnNext: HTMLButtonElement;
  private progressBar: HTMLElement;

  constructor() {
    this.canvas = new Canvas('game-canvas');
    this.renderer = new PuzzleRenderer(this.canvas);
    this.puzzle = new Puzzle(levels[this.currentLevel]);

    // Get UI elements
    this.btnHome = document.getElementById('btn-home') as HTMLButtonElement;
    this.btnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
    this.btnNext = document.getElementById('btn-next') as HTMLButtonElement;
    this.progressBar = document.getElementById('progress-bar') as HTMLElement;

    this.initializeSatisfiedState();
    this.setupEventListeners();
    this.updateProgressBar();
    this.startAnimationLoop();
  }

  private initializeSatisfiedState(): void {
    this.previousSatisfied.clear();
    for (const node of this.puzzle.nodes.values()) {
      this.previousSatisfied.set(node.id, node.isSatisfied);
    }
  }

  private setupEventListeners(): void {
    // Mouse events for drag and drop
    this.canvas.element.addEventListener('mousedown', (e) => this.handleDragStart(e));
    this.canvas.element.addEventListener('mousemove', (e) => this.handleDragMove(e));
    this.canvas.element.addEventListener('mouseup', (e) => this.handleDragEnd(e));
    this.canvas.element.addEventListener('mouseleave', () => this.handleDragCancel());

    // Touch events for drag and drop
    this.canvas.element.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.handleDragStart(e.touches[0]);
    });
    this.canvas.element.addEventListener('touchmove', (e) => {
      e.preventDefault();
      this.handleDragMove(e.touches[0]);
    });
    this.canvas.element.addEventListener('touchend', (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      this.handleDragEnd(touch);
    });
    this.canvas.element.addEventListener('touchcancel', () => this.handleDragCancel());

    // Button handlers
    this.btnHome.addEventListener('click', () => this.resetLevel());
    this.btnUndo.addEventListener('click', () => this.undo());
    this.btnNext.addEventListener('click', () => this.nextLevel());

    // Window resize
    window.addEventListener('resize', () => {
      this.render();
    });
  }

  private getCanvasCoords(e: MouseEvent | Touch): { x: number; y: number } {
    const rect = this.canvas.element.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  private handleDragStart(e: MouseEvent | Touch): void {
    const { x, y } = this.getCanvasCoords(e);
    const node = this.renderer.getNodeAtPosition(this.puzzle, x, y);

    if (node && node.canAcceptMore) {
      this.selectedNode = node;
      this.isDragging = true;
      this.renderer.setSelectedNode(node);
      this.renderer.setIsDragging(true);
      this.renderer.setDragPosition({ x, y });
      this.canvas.element.classList.add('dragging');
    }
  }

  private handleDragMove(e: MouseEvent | Touch): void {
    const { x, y } = this.getCanvasCoords(e);

    if (this.isDragging && this.selectedNode) {
      this.renderer.setDragPosition({ x, y });

      // Check what node we're hovering over
      const hoveredNode = this.renderer.getNodeAtPosition(this.puzzle, x, y);
      this.renderer.setHoveredNode(hoveredNode || null);

      // Check if connection would be valid
      if (hoveredNode && hoveredNode !== this.selectedNode) {
        const canConnect = this.puzzle.canConnect(this.selectedNode, hoveredNode);
        this.renderer.setInvalidConnection(!canConnect);
      } else {
        this.renderer.setInvalidConnection(false);
      }
    } else {
      // Just hovering, not dragging - show hover state
      const hoveredNode = this.renderer.getNodeAtPosition(this.puzzle, x, y);
      this.renderer.setHoveredNode(hoveredNode || null);
    }
  }

  private handleDragEnd(e: MouseEvent | Touch): void {
    if (!this.isDragging || !this.selectedNode) {
      this.resetDragState();
      return;
    }

    const { x, y } = this.getCanvasCoords(e);
    const targetNode = this.renderer.getNodeAtPosition(this.puzzle, x, y);

    if (targetNode && targetNode !== this.selectedNode) {
      // Check if there's an existing connection to toggle
      const existingConnection = this.puzzle.getConnectionBetween(this.selectedNode, targetNode);

      if (existingConnection) {
        // Remove existing connection
        this.puzzle.disconnect(existingConnection);
        this.checkSatisfiedChanges();
      } else if (this.puzzle.canConnect(this.selectedNode, targetNode)) {
        // Create new connection
        this.puzzle.connect(this.selectedNode, targetNode);
        this.checkSatisfiedChanges();
      }

      this.checkWinCondition();
    }

    this.resetDragState();
    this.render(); // Force immediate render
  }

  private handleDragCancel(): void {
    this.resetDragState();
  }

  private resetDragState(): void {
    this.selectedNode = null;
    this.isDragging = false;
    this.renderer.setSelectedNode(null);
    this.renderer.setIsDragging(false);
    this.renderer.setDragPosition(null);
    this.renderer.setHoveredNode(null);
    this.renderer.setInvalidConnection(false);
    this.canvas.element.classList.remove('dragging');
  }

  private checkSatisfiedChanges(): void {
    for (const node of this.puzzle.nodes.values()) {
      const wasSatisfied = this.previousSatisfied.get(node.id) || false;
      const isSatisfied = node.isSatisfied;

      if (!wasSatisfied && isSatisfied) {
        // Node just became satisfied - trigger rotation
        this.renderer.onNodeSatisfied(node.id);
      } else if (wasSatisfied && !isSatisfied) {
        // Node became unsatisfied
        this.renderer.onNodeUnsatisfied(node.id);
      }

      this.previousSatisfied.set(node.id, isSatisfied);
    }
  }

  private checkWinCondition(): void {
    if (this.puzzle.isComplete) {
      this.btnNext.disabled = false;
      setTimeout(() => {
        this.showWinEffect();
      }, 100);
    } else {
      this.btnNext.disabled = true;
    }
    this.updateProgressBar();
  }

  private showWinEffect(): void {
    this.progressBar.style.transform = 'scale(1.1)';
    setTimeout(() => {
      this.progressBar.style.transform = 'scale(1)';
    }, 200);
  }

  private updateProgressBar(): void {
    const totalLevels = levels.length;
    this.progressBar.innerHTML = '';

    for (let i = 0; i < totalLevels; i++) {
      const hex = document.createElement('div');
      hex.className = 'progress-hex';
      if (i < this.currentLevel || (i === this.currentLevel && this.puzzle.isComplete)) {
        hex.classList.add('completed');
      }
      this.progressBar.appendChild(hex);
    }
  }

  private resetLevel(): void {
    this.puzzle.reset();
    this.resetDragState();
    this.renderer.resetAnimations();
    this.initializeSatisfiedState();
    this.btnNext.disabled = true;
    this.updateProgressBar();
    this.render();
  }

  private undo(): void {
    this.puzzle.undo();
    this.resetDragState();
    this.checkSatisfiedChanges();
    this.checkWinCondition();
  }

  private nextLevel(): void {
    if (this.currentLevel < levels.length - 1) {
      this.currentLevel++;
      this.puzzle = new Puzzle(levels[this.currentLevel]);
      this.resetDragState();
      this.renderer.resetAnimations();
      this.initializeSatisfiedState();
      this.btnNext.disabled = true;
      this.updateProgressBar();
      this.render();
    }
  }

  private startAnimationLoop(): void {
    const animate = () => {
      const needsRedraw = this.renderer.updateAnimations(this.puzzle);
      if (needsRedraw || this.isDragging) {
        this.render();
      }
      this.animationFrameId = requestAnimationFrame(animate);
    };

    // Initial render
    this.render();
    animate();
  }

  private render(): void {
    this.renderer.render(this.puzzle);
  }
}

// Start the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new Game();
});
