import { Router } from 'express';
import { getEntry, listDates, upsertEntry } from '../controllers/diaryController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireSubscription } from '../middleware/subscription.js';

const router = Router();

router.use(requireAuth, requireSubscription);
// "/dates" must be registered before "/:date"
router.get('/dates', listDates);
router.get('/:date', getEntry);
router.put('/:date', upsertEntry);

export default router;
