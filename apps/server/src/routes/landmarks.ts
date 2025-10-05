import { Router } from 'express';
import { listLandmarks, createLandmark, updateLandmark, deleteLandmark } from '../controllers/landmarkController';

const router = Router();

router.get('/', listLandmarks);
router.post('/', createLandmark);
router.put('/:id', updateLandmark);
router.delete('/:id', deleteLandmark);

export default router;
