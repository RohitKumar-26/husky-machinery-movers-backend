import { Router } from 'express';
import {
  createApiAccessToken,
  getApiAccessToken,
  validateTokenController,
  getApiAccessTokens,
  getApiAccessTokensByUserIdController,
  updateApiAccessTokenController,
  deleteApiAccessTokenController,
  deactivateApiAccessTokenController,
  reactivateApiAccessTokenController,
} from '../../controllers';
import {
  validateCreateApiAccessToken,
  validateUpdateApiAccessToken,
  authenticateApiToken,
} from '../../middleware';

const router = Router();

// Create new API access token
router.post('/', authenticateApiToken, validateCreateApiAccessToken, createApiAccessToken);

// Validate token (public endpoint for token verification)
router.post('/validate', validateTokenController);

// Get all API access tokens with filtering
router.get('/', authenticateApiToken, getApiAccessTokens);

// Get API access tokens by user ID
router.get('/user/:userId', authenticateApiToken, getApiAccessTokensByUserIdController);

// Get API access token by ID
router.get('/:id', authenticateApiToken, getApiAccessToken);

// Update API access token
router.put('/:id', authenticateApiToken, validateUpdateApiAccessToken, updateApiAccessTokenController);

// Deactivate API access token
router.patch('/:id/deactivate', authenticateApiToken, deactivateApiAccessTokenController);

// Reactivate API access token
router.patch('/:id/reactivate', authenticateApiToken, reactivateApiAccessTokenController);

// Delete API access token
router.delete('/:id', authenticateApiToken, deleteApiAccessTokenController);

export default router;