import type { LevelData } from './types';

// Levels are defined with normalized coordinates (0-1 range)
// They will be scaled to fit the canvas

export const levels: LevelData[] = [
  {
    id: 'level-1',
    name: 'The Awakening',
    nodes: [
      { id: 'n1', x: 0.5, y: 0.2, requiredConnections: 1 },
      { id: 'n2', x: 0.3, y: 0.4, requiredConnections: 2 },
      { id: 'n3', x: 0.7, y: 0.4, requiredConnections: 2 },
      { id: 'n4', x: 0.5, y: 0.6, requiredConnections: 2 },
      { id: 'n5', x: 0.5, y: 0.8, requiredConnections: 1 },
    ]
  },
  {
    id: 'level-2',
    name: 'The Elder Sign',
    nodes: [
      // Top
      { id: 'n1', x: 0.5, y: 0.15, requiredConnections: 2 },
      // Upper row
      { id: 'n2', x: 0.3, y: 0.3, requiredConnections: 3 },
      { id: 'n3', x: 0.7, y: 0.3, requiredConnections: 3 },
      // Middle
      { id: 'n4', x: 0.2, y: 0.5, requiredConnections: 2 },
      { id: 'n5', x: 0.5, y: 0.5, requiredConnections: 4 },
      { id: 'n6', x: 0.8, y: 0.5, requiredConnections: 2 },
      // Lower row
      { id: 'n7', x: 0.3, y: 0.7, requiredConnections: 3 },
      { id: 'n8', x: 0.7, y: 0.7, requiredConnections: 3 },
      // Bottom
      { id: 'n9', x: 0.5, y: 0.85, requiredConnections: 2 },
    ]
  },
  {
    id: 'level-3',
    name: 'Cthulhu Rising',
    nodes: [
      // Top point
      { id: 'n1', x: 0.5, y: 0.1, requiredConnections: 2 },
      // Second row
      { id: 'n2', x: 0.35, y: 0.25, requiredConnections: 3 },
      { id: 'n3', x: 0.65, y: 0.25, requiredConnections: 3 },
      // Third row
      { id: 'n4', x: 0.2, y: 0.4, requiredConnections: 2 },
      { id: 'n5', x: 0.5, y: 0.4, requiredConnections: 4 },
      { id: 'n6', x: 0.8, y: 0.4, requiredConnections: 2 },
      // Fourth row
      { id: 'n7', x: 0.25, y: 0.55, requiredConnections: 3 },
      { id: 'n8', x: 0.5, y: 0.55, requiredConnections: 4 },
      { id: 'n9', x: 0.75, y: 0.55, requiredConnections: 3 },
      // Fifth row
      { id: 'n10', x: 0.3, y: 0.7, requiredConnections: 2 },
      { id: 'n11', x: 0.5, y: 0.7, requiredConnections: 3 },
      { id: 'n12', x: 0.7, y: 0.7, requiredConnections: 2 },
      // Bottom
      { id: 'n13', x: 0.4, y: 0.85, requiredConnections: 2 },
      { id: 'n14', x: 0.6, y: 0.85, requiredConnections: 2 },
    ]
  }
];
