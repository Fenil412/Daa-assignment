export interface LatLng {
  lat: number;
  lng: number;
}

export interface GraphNode {
  id: string;
  position: LatLng;
}

export interface GraphEdge {
  from: string;
  to: string;
  distanceMeters: number;
  speedKph?: number; // optional for time weight
}

export interface WeightedGraph {
  nodes: Map<string, GraphNode>;
  adjacency: Map<string, GraphEdge[]>; // outgoing edges
}

export type WeightMode = 'distance' | 'time';

export interface RouteResult {
  pathNodeIds: string[];
  totalDistanceMeters: number;
  totalTimeSeconds: number;
}
