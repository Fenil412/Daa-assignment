import { Request, Response } from 'express';
import { LandmarkModel } from '../models/Landmark';
import { broadcast } from '../sockets';

export async function listLandmarks(_req: Request, res: Response) {
  const items = await LandmarkModel.find({}).lean();
  res.json(items);
}

export async function createLandmark(req: Request, res: Response) {
  try {
    const doc = await LandmarkModel.create(req.body);
    broadcast('landmark:created', doc.toJSON());
    res.status(201).json(doc);
  } catch (err) {
    res.status(400).json({ error: 'Failed to create landmark' });
  }
}

export async function updateLandmark(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const doc = await LandmarkModel.findByIdAndUpdate(id, req.body, { new: true });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    broadcast('landmark:updated', doc.toJSON());
    res.json(doc);
  } catch (err) {
    res.status(400).json({ error: 'Failed to update landmark' });
  }
}

export async function deleteLandmark(req: Request, res: Response) {
  try {
    const { id } = req.params;
    const doc = await LandmarkModel.findByIdAndDelete(id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    broadcast('landmark:deleted', { _id: id });
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: 'Failed to delete landmark' });
  }
}
