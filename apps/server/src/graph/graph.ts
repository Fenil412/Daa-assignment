import { GraphEdge, GraphNode, WeightedGraph } from './types';

export function createGraph(): WeightedGraph {
  return { nodes: new Map(), adjacency: new Map() };
}

export function addNode(graph: WeightedGraph, node: GraphNode): void {
  graph.nodes.set(node.id, node);
  if (!graph.adjacency.has(node.id)) graph.adjacency.set(node.id, []);
}

export function addEdge(graph: WeightedGraph, edge: GraphEdge): void {
  if (!graph.nodes.has(edge.from) || !graph.nodes.has(edge.to)) {
    throw new Error('Edge endpoints must be added as nodes first');
  }
  const list = graph.adjacency.get(edge.from)!;
  list.push(edge);
}

export function neighbors(graph: WeightedGraph, nodeId: string): GraphEdge[] {
  return graph.adjacency.get(nodeId) || [];
}
