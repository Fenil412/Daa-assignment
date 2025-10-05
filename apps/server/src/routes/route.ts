import { Router } from 'express';
import { computeRoute } from '../controllers/routeController';

const router = Router();
router.post('/compute', computeRoute);

export default router;
