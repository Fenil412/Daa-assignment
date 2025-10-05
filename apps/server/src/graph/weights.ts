import { GraphEdge } from './types';

export function edgeWeight(edge: GraphEdge, mode: 'distance' | 'time' = 'distance'): number {
  if (mode === 'distance') return edge.distanceMeters;
  const speed = edge.speedKph && edge.speedKph > 0 ? edge.speedKph : 40; // default
  return (edge.distanceMeters / 1000) / speed * 3600; // seconds
}
