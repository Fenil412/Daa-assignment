import { neighbors } from './graph';
import { edgeWeight } from './weights';
import { RouteResult, WeightedGraph } from './types';

function heuristic(nodeId: string, targetId: string, positions: Map<string, { lat: number; lng: number }>): number {
  const a = positions.get(nodeId)!;
  const b = positions.get(targetId)!;
  const R = 6371000;
  const toRadians = (v: number) => (v * Math.PI) / 180;
  const dLat = toRadians(b.lat - a.lat);
  const dLon = toRadians(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(a.lat)) * Math.cos(toRadians(b.lat)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  const dist = R * c;
  return dist; // meters; compatible with distance weight
}

export function aStar(
  graph: WeightedGraph,
  sourceId: string,
  targetId: string,
  mode: 'distance' | 'time' = 'distance'
): RouteResult | null {
  if (!graph.nodes.has(sourceId) || !graph.nodes.has(targetId)) return null;

  const positions = new Map<string, { lat: number; lng: number }>();
  for (const [id, node] of graph.nodes.entries()) positions.set(id, node.position);

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const prev = new Map<string, string | null>();

  for (const id of graph.nodes.keys()) {
    gScore.set(id, Infinity);
    fScore.set(id, Infinity);
    prev.set(id, null);
  }
  gScore.set(sourceId, 0);
  fScore.set(sourceId, heuristic(sourceId, targetId, positions));

  const open: Array<{ id: string; f: number }> = [{ id: sourceId, f: fScore.get(sourceId)! }];
  const inOpen = new Set<string>([sourceId]);

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f);
    const { id: current } = open.shift()!;
    inOpen.delete(current);

    if (current === targetId) break;

    for (const edge of neighbors(graph, current)) {
      const tentative = gScore.get(current)! + edgeWeight(edge, mode);
      if (tentative < gScore.get(edge.to)!) {
        prev.set(edge.to, current);
        gScore.set(edge.to, tentative);
        const f = tentative + heuristic(edge.to, targetId, positions);
        fScore.set(edge.to, f);
        if (!inOpen.has(edge.to)) {
          open.push({ id: edge.to, f });
          inOpen.add(edge.to);
        }
      }
    }
  }

  if (!prev.get(targetId) && sourceId !== targetId) return null;

  const pathNodeIds: string[] = [];
  let u: string | null = targetId;
  while (u) {
    pathNodeIds.unshift(u);
    u = prev.get(u) || null;
  }

  let totalDistanceMeters = 0;
  let totalTimeSeconds = 0;
  for (let i = 0; i < pathNodeIds.length - 1; i++) {
    const from = pathNodeIds[i];
    const to = pathNodeIds[i + 1];
    const edge = neighbors(graph, from).find((e) => e.to === to);
    if (!edge) continue;
    totalDistanceMeters += edge.distanceMeters;
    totalTimeSeconds += edgeWeight(edge, 'time');
  }

  return { pathNodeIds, totalDistanceMeters, totalTimeSeconds };
}
