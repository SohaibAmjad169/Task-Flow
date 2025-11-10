import { Router } from 'express';
import { TaskController } from '../controllers/taskController';
import { authMiddleware } from '../middlewares/authMiddleware';

const router = Router();
router.use(authMiddleware);

router.get('/', TaskController.list);
router.post('/', TaskController.create);
router.get('/:id', TaskController.get);
router.patch('/:id', TaskController.update);
router.delete('/:id', TaskController.delete);
router.post('/:id/start', TaskController.startTimer);
router.post('/:id/stop', TaskController.stopTimer);

export default router;
