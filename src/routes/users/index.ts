import { Router } from 'express';
import {
  createUser,
  getUser,
  getUserByEmailController,
  getUsers,
  updateUserController,
  deleteUserController,
  deactivateUserController,
  reactivateUserController,
  getActiveUsersController,
  getUsersByRoleController,
  login,
} from '../../controllers';
import {
  validateCreateUser,
  validateUpdateUser,
  validateLogin,
  authenticateApiToken,
} from '../../middleware';

const router = Router();

// Login user (public route)
router.post('/login', validateLogin, login);

// Create new user
router.post('/', authenticateApiToken, validateCreateUser, createUser);

// Get all users with filtering
router.get('/', authenticateApiToken, getUsers);

// Get active users only
router.get('/active', authenticateApiToken, getActiveUsersController);

// Get users by role
router.get('/role/:role', authenticateApiToken, getUsersByRoleController);

// Get user by email
router.get('/email/:email', authenticateApiToken, getUserByEmailController);

// Get user by ID
router.get('/:id', authenticateApiToken, getUser);

// Update user
router.put('/:id', authenticateApiToken, validateUpdateUser, updateUserController);

// Deactivate user
router.patch('/:id/deactivate', authenticateApiToken, deactivateUserController);

// Reactivate user
router.patch('/:id/reactivate', authenticateApiToken, reactivateUserController);

// Delete user
router.delete('/:id', authenticateApiToken, deleteUserController);

export default router;