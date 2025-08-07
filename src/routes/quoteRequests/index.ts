import { Router } from 'express';
import { createQuoteRequest } from '../../controllers';
import { validateCreateQuoteRequest, authenticateApiToken } from '../../middleware';

const router = Router();

router.post('/', authenticateApiToken, validateCreateQuoteRequest, createQuoteRequest);

export default router;