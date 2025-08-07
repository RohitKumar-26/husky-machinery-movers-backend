import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../utils';
import { createError } from '../errorHandler';
import { HttpStatusCode, ErrorCode } from '../../types';
import { findApiAccessTokenByToken, updateTokenLastUsed, findUserById } from '../../repositories';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  tokenId?: string;
  user?: any;
}

export const authenticateApiToken = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.header('Authorization');
    
    if (!authHeader) {
      ApiResponse.unauthorized(res, 'Authorization header is required');
      return;
    }

    if (!authHeader.startsWith('Bearer ')) {
      ApiResponse.unauthorized(res, 'Invalid authorization format. Use Bearer token');
      return;
    }

    const token = authHeader.substring(7);
    
    if (!token) {
      ApiResponse.unauthorized(res, 'Access token is required');
      return;
    }

    // Validate token format (hmm_xxxxx)
    if (!token.startsWith('hmm_')) {
      ApiResponse.unauthorized(res, 'Invalid token format');
      return;
    }

    // Find token in database
    const apiToken = await findApiAccessTokenByToken(token);
    
    if (!apiToken) {
      ApiResponse.unauthorized(res, 'Invalid or expired token');
      return;
    }

    if (!apiToken.isActive) {
      ApiResponse.unauthorized(res, 'Token is inactive');
      return;
    }

    // Find associated user
    const user = await findUserById(apiToken.userId);
    
    if (!user) {
      ApiResponse.unauthorized(res, 'Associated user not found');
      return;
    }

    if (!user.isActive) {
      ApiResponse.unauthorized(res, 'User account is inactive');
      return;
    }

    // Update token last used timestamp
    await updateTokenLastUsed(apiToken.id);

    // Attach user and token info to request
    req.userId = user.id;
    req.tokenId = apiToken.id;
    req.user = user;
    
    next();
  } catch (error) {
    const customError = createError(
      'Authentication failed',
      HttpStatusCode.UNAUTHORIZED,
      ErrorCode.UNAUTHORIZED
    );
    next(customError);
  }
};