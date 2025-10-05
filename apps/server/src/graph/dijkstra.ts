import { neighbors } from './graph';
import { edgeWeight } from './weights';
import { RouteResult, WeightedGraph } from './types';

export function dijkstra(
  graph: WeightedGraph,
  sourceId: string,
  targetId: string,
  mode: 'distance' | 'time' = 'distance'
): RouteResult | null {
  if (!graph.nodes.has(sourceId) || !graph.nodes.has(targetId)) return null;

  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const visited = new Set<string>();

  for (const id of graph.nodes.keys()) {
    dist.set(id, Infinity);
    prev.set(id, null);
  }
  dist.set(sourceId, 0);

  const queue: Array<{ id: string; d: number }> = [{ id: sourceId, d: 0 }];

  while (queue.length > 0) {
    queue.sort((a, b) => a.d - b.d);
    const { id: u } = queue.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);

    if (u === targetId) break;

    for (const edge of neighbors(graph, u)) {
      const v = edge.to;
      const w = edgeWeight(edge, mode);
      const alt = dist.get(u)! + w;
      if (alt < dist.get(v)!) {
        dist.set(v, alt);
        prev.set(v, u);
        queue.push({ id: v, d: alt });
      }
    }
  }

  if (dist.get(targetId)! === Infinity) return null;

  const pathNodeIds: string[] = [];
  let u: string | null = targetId;
  while (u) {
    pathNodeIds.unshift(u);
    u = prev.get(u) || null;
  }

  // Aggregate totals using distance and time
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
