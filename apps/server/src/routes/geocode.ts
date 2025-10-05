import { Router } from 'express';
import axios from 'axios';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { q } = req.query as { q?: string };
    if (!q) return res.status(400).json({ error: 'q required' });

    // Use Nominatim (OpenStreetMap) public API for demo purposes
    const url = 'https://nominatim.openstreetmap.org/search';
    const { data } = await axios.get(url, {
      params: { q, format: 'json', limit: 5 },
      headers: { 'User-Agent': 'smart-nav-demo/0.1 (edu)' },
    });

    const results = (data as any[]).map((item) => ({
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'geocoding failed' });
  }
});

export default router;
