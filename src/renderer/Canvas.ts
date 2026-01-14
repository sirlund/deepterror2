export class Canvas {
  readonly element: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  private _width: number = 0;
  private _height: number = 0;
  private _scale: number = 1;

  constructor(canvasId: string) {
    const element = document.getElementById(canvasId) as HTMLCanvasElement;
    if (!element) throw new Error(`Canvas element #${canvasId} not found`);

    this.element = element;
    const ctx = element.getContext('2d');
    if (!ctx) throw new Error('Failed to get 2D context');
    this.ctx = ctx;

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private resize(): void {
    const dpr = window.devicePixelRatio || 1;
    const container = this.element.parentElement;
    if (!container) return;

    // Use a fixed aspect ratio for the game area
    const maxWidth = Math.min(container.clientWidth, 500);
    const maxHeight = Math.min(container.clientHeight - 140, 700); // Leave room for UI

    // Maintain aspect ratio
    const aspectRatio = 9 / 16;
    let width = maxWidth;
    let height = width / aspectRatio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }

    this._width = width;
    this._height = height;
    this._scale = dpr;

    this.element.width = width * dpr;
    this.element.height = height * dpr;
    this.element.style.width = `${width}px`;
    this.element.style.height = `${height}px`;

    this.ctx.scale(dpr, dpr);
  }

  get width(): number {
    return this._width;
  }

  get height(): number {
    return this._height;
  }

  clear(): void {
    this.ctx.clearRect(0, 0, this._width, this._height);
  }

  // Convert normalized coordinates (0-1) to canvas coordinates
  toCanvasX(normalizedX: number): number {
    const padding = 60;
    return padding + normalizedX * (this._width - padding * 2);
  }

  toCanvasY(normalizedY: number): number {
    const padding = 60;
    return padding + normalizedY * (this._height - padding * 2);
  }

  // Convert canvas coordinates to normalized
  toNormalizedX(canvasX: number): number {
    const padding = 60;
    return (canvasX - padding) / (this._width - padding * 2);
  }

  toNormalizedY(canvasY: number): number {
    const padding = 60;
    return (canvasY - padding) / (this._height - padding * 2);
  }
}
