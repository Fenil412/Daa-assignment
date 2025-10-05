import { Request, Response } from 'express';
import { createGraph, addNode, addEdge } from '../graph/graph';
import { dijkstra } from '../graph/dijkstra';
import { aStar } from '../graph/astar';
import { WeightMode } from '../graph/types';
import { applyLandmarkWeightAdjustments } from '../utils/landmarkWeights';
import { LandmarkModel } from '../models/Landmark';

// Simple in-memory demo graph (square) if no OSM loaded.
function buildDemoGraph() {
  const g = createGraph();
  addNode(g, { id: 'A', position: { lat: 37.7749, lng: -122.4194 } });
  addNode(g, { id: 'B', position: { lat: 37.7759, lng: -122.4094 } });
  addNode(g, { id: 'C', position: { lat: 37.7849, lng: -122.4094 } });
  addNode(g, { id: 'D', position: { lat: 37.7849, lng: -122.4194 } });

  // distances are rough
  addEdge(g, { from: 'A', to: 'B', distanceMeters: 900, speedKph: 40 });
  addEdge(g, { from: 'B', to: 'C', distanceMeters: 1000, speedKph: 40 });
  addEdge(g, { from: 'C', to: 'D', distanceMeters: 900, speedKph: 40 });
  addEdge(g, { from: 'D', to: 'A', distanceMeters: 1000, speedKph: 40 });
  addEdge(g, { from: 'A', to: 'C', distanceMeters: 1800, speedKph: 50 });
  addEdge(g, { from: 'B', to: 'D', distanceMeters: 1800, speedKph: 50 });

  return g;
}

export async function computeRoute(req: Request, res: Response) {
  try {
    const { sourceId, targetId, algorithm = 'astar', mode = 'time' } = req.body as {
      sourceId: string;
      targetId: string;
      algorithm?: 'dijkstra' | 'astar';
      mode?: WeightMode;
    };

    if (!sourceId || !targetId) return res.status(400).json({ error: 'sourceId and targetId required' });

    // TODO: replace with OSM-based graph; demo for now
    const graph = buildDemoGraph();

    // Apply landmark adjustments
    const landmarks = await LandmarkModel.find({}).lean();
    applyLandmarkWeightAdjustments(graph, landmarks);

    const result = algorithm === 'dijkstra'
      ? dijkstra(graph, sourceId, targetId, mode)
      : aStar(graph, sourceId, targetId, mode);

    if (!result) return res.status(404).json({ error: 'No route found' });

    return res.json({
      ...result,
      nodes: result.pathNodeIds.map((id) => graph.nodes.get(id)),
      algorithm,
      mode,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Route computation failed' });
  }
}
