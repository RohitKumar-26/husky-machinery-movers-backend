import { Request, Response } from 'express';
import {
  createNewUser,
  getUserById,
  getUserByEmail,
  getAllUsers,
  updateUser,
  deleteUser,
  deactivateUser,
  reactivateUser,
  getActiveUsers,
  getUsersByRole,
  loginUser,
} from '../../services';
import { ApiResponse } from '../../utils';
import { CreateUserRequest, UpdateUserRequest, LoginRequest } from '../../types';
import { asyncHandler } from '../../middleware';

export const createUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const userData: CreateUserRequest = req.body;
    
    const user = await createNewUser(userData);
    
    ApiResponse.created(
      res,
      user,
      'User created successfully'
    );
  }
);

export const getUser = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    
    if (!id) {
      ApiResponse.badRequest(res, 'User ID is required');
      return;
    }
    
    const user = await getUserById(id);
    
    ApiResponse.success(
      res,
      user,
      'User retrieved successfully'
    );
  }
);

export const getUserByEmailController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { email } = req.params;
    
    if (!email) {
      ApiResponse.badRequest(res, 'Email is required');
      return;
    }
    
    const user = await getUserByEmail(email);
    
    ApiResponse.success(
      res,
      user,
      'User retrieved successfully'
    );
  }
);

export const getUsers = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const role = req.query.role as string;
    const isActive = req.query.isActive === 'true' ? true : req.query.isActive === 'false' ? false : undefined;
    
    const result = await getAllUsers(page, limit, role, isActive);
    
    ApiResponse.list(
      res,
      result.users,
      result.pagination,
      'Users retrieved successfully'
    );
  }
);

export const updateUserController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    const updates: UpdateUserRequest = req.body;
    
    if (!id) {
      ApiResponse.badRequest(res, 'User ID is required');
      return;
    }
    
    const user = await updateUser(id, updates);
    
    ApiResponse.updated(
      res,
      user,
      'User updated successfully'
    );
  }
);

export const deleteUserController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    
    if (!id) {
      ApiResponse.badRequest(res, 'User ID is required');
      return;
    }
    
    const result = await deleteUser(id);
    
    ApiResponse.deleted(
      res,
      'User deleted successfully',
      result
    );
  }
);

export const deactivateUserController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    
    if (!id) {
      ApiResponse.badRequest(res, 'User ID is required');
      return;
    }
    
    const user = await deactivateUser(id);
    
    ApiResponse.updated(
      res,
      user,
      'User deactivated successfully'
    );
  }
);

export const reactivateUserController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params;
    
    if (!id) {
      ApiResponse.badRequest(res, 'User ID is required');
      return;
    }
    
    const user = await reactivateUser(id);
    
    ApiResponse.updated(
      res,
      user,
      'User reactivated successfully'
    );
  }
);

export const getActiveUsersController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    const result = await getActiveUsers(page, limit);
    
    ApiResponse.list(
      res,
      result.users,
      result.pagination,
      'Active users retrieved successfully'
    );
  }
);

export const getUsersByRoleController = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { role } = req.params;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    
    if (!role) {
      ApiResponse.badRequest(res, 'Role is required');
      return;
    }
    
    const result = await getUsersByRole(role, page, limit);
    
    ApiResponse.list(
      res,
      result.users,
      result.pagination,
      `Users with role '${role}' retrieved successfully`
    );
  }
);

export const login = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const loginData: LoginRequest = req.body;
    
    const result = await loginUser(loginData);
    
    ApiResponse.success(
      res,
      result,
      'Login successful'
    );
  }
);