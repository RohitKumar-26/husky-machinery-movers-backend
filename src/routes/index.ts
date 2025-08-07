import { Router } from 'express';
import quoteRequestsRoutes from './quoteRequests';
import usersRoutes from './users';

const router = Router();

router.use('/quote-requests', quoteRequestsRoutes);
router.use('/users', usersRoutes);

export default router;