import { WeightedGraph } from '../graph/types';
import { LandmarkDocument } from '../models/Landmark';
import { haversineDistanceMeters } from './distance';

export function applyLandmarkWeightAdjustments(graph: WeightedGraph, landmarks: Array<Partial<LandmarkDocument>>): void {
  for (const [fromId, edges] of graph.adjacency.entries()) {
    const fromNode = graph.nodes.get(fromId)!;
    for (const edge of edges) {
      const toNode = graph.nodes.get(edge.to)!;
      let slowdownFactor = 1;
      for (const lm of landmarks) {
        if (lm.latitude == null || lm.longitude == null) continue;
        const d1 = haversineDistanceMeters(fromNode.position.lat, fromNode.position.lng, lm.latitude, lm.longitude);
        const d2 = haversineDistanceMeters(toNode.position.lat, toNode.position.lng, lm.latitude, lm.longitude);
        const radius = lm.radiusMeters ?? 50;
        if (d1 <= radius || d2 <= radius) {
          const severity = typeof lm.severity === 'number' ? Math.max(0, Math.min(1, lm.severity)) : 0.5;
          const factor = 1 + severity; // up to 2x weight near severe landmarks
          slowdownFactor = Math.max(slowdownFactor, factor);
        }
      }
      edge.distanceMeters = edge.distanceMeters * slowdownFactor;
      if (edge.speedKph) edge.speedKph = edge.speedKph / slowdownFactor;
    }
  }
}
