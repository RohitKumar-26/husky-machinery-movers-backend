import {
  createUser,
  findUserById,
  findUserByEmail,
  findAllUsers,
  updateUserById,
  deleteUserById,
  findActiveUsers,
  findUsersByRole,
  createApiAccessToken,
} from '../../repositories';
import { CreateUserRequest, UpdateUserRequest, UserRole, LoginRequest } from '../../types';
import { createError } from '../../middleware/errorHandler';
import { HttpStatusCode, ErrorCode } from '../../types';

export const createNewUser = async (userData: CreateUserRequest) => {
  const existingUser = await findUserByEmail(userData.email);
  
  if (existingUser) {
    throw createError('User with this email already exists', HttpStatusCode.CONFLICT, ErrorCode.RESOURCE_CONFLICT);
  }

  const user = await createUser({
    ...userData,
    role: userData.role || UserRole.USER,
  });
  
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

export const getUserById = async (id: string) => {
  const user = await findUserById(id);
  
  if (!user) {
    throw createError('User not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return user;
};

export const getUserByEmail = async (email: string) => {
  const user = await findUserByEmail(email);
  
  if (!user) {
    throw createError('User not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return user;
};

export const getAllUsers = async (page: number = 1, limit: number = 10, role?: string, isActive?: boolean) => {
  const filter: any = {};
  if (role) filter.role = role;
  if (typeof isActive === 'boolean') filter.isActive = isActive;
  
  const { users, total } = await findAllUsers(filter, page, limit);
  
  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

export const updateUser = async (id: string, updates: UpdateUserRequest) => {
  if (updates.email) {
    const existingUser = await findUserByEmail(updates.email);
    if (existingUser && existingUser.id !== id) {
      throw createError('User with this email already exists', HttpStatusCode.CONFLICT, ErrorCode.RESOURCE_CONFLICT);
    }
  }

  const user = await updateUserById(id, updates);
  
  if (!user) {
    throw createError('User not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return user;
};

export const deleteUser = async (id: string) => {
  const user = await deleteUserById(id);
  
  if (!user) {
    throw createError('User not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return { id, deletedAt: new Date().toISOString() };
};

export const deactivateUser = async (id: string) => {
  const user = await updateUserById(id, { isActive: false });
  
  if (!user) {
    throw createError('User not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return user;
};

export const reactivateUser = async (id: string) => {
  const user = await updateUserById(id, { isActive: true });
  
  if (!user) {
    throw createError('User not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return user;
};

export const getActiveUsers = async (page: number = 1, limit: number = 10) => {
  const { users, total } = await findActiveUsers(page, limit);
  
  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

export const getUsersByRole = async (role: string, page: number = 1, limit: number = 10) => {
  if (!Object.values(UserRole).includes(role as UserRole)) {
    throw createError('Invalid role specified', HttpStatusCode.BAD_REQUEST, ErrorCode.INVALID_INPUT);
  }

  const { users, total } = await findUsersByRole(role, page, limit);
  
  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1,
    },
  };
};

export const loginUser = async (loginData: LoginRequest) => {
  const user = await findUserByEmail(loginData.email);
  
  if (!user) {
    throw createError('Invalid email or password', HttpStatusCode.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
  }

  if (!user.isActive) {
    throw createError('Account is deactivated', HttpStatusCode.FORBIDDEN, ErrorCode.FORBIDDEN);
  }

  const isPasswordValid = await user.comparePassword(loginData.password);
  
  if (!isPasswordValid) {
    throw createError('Invalid email or password', HttpStatusCode.UNAUTHORIZED, ErrorCode.UNAUTHORIZED);
  }

  const { token, plainTextToken } = await createApiAccessToken(user.id, 'Login Token');

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    token: plainTextToken,
  };
};