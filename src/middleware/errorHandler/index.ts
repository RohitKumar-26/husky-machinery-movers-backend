import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../../utils/responses';
import { ErrorCode, HttpStatusCode } from '../../types/responses';
import { NODE_ENV } from '../../config/env';
import mongoose from 'mongoose';

export interface CustomError extends Error {
  statusCode?: number;
  code?: ErrorCode | number;
  isOperational?: boolean;
  keyValue?: Record<string, any>;
  path?: string;
  value?: any;
  kind?: string;
}

export const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error
  console.error(`Error: ${err.name} - ${err.message}`);
  if (NODE_ENV === 'development') {
    console.error('Stack:', err.stack);
  }

  // MongoDB validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values((err as any).errors).map((val: any) => ({
      field: val.path,
      message: val.message
    }));
    ApiResponse.validation(res, errors, 'Validation failed');
    return;
  }

  // MongoDB CastError
  if (err.name === 'CastError') {
    const message = `Invalid ${err.path}: ${err.value}`;
    ApiResponse.badRequest(res, message);
    return;
  }

  // MongoDB duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    const value = field ? err.keyValue?.[field] : 'unknown';
    const message = field ? `${field} '${value}' already exists` : 'Duplicate key error';
    ApiResponse.conflict(res, message);
    return;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    ApiResponse.unauthorized(res, 'Invalid token');
    return;
  }

  if (err.name === 'TokenExpiredError') {
    ApiResponse.unauthorized(res, 'Token expired');
    return;
  }

  // Custom operational errors
  if (err.statusCode) {
    const statusCode = err.statusCode;
    const errorCode = mapStatusCodeToErrorCode(statusCode);
    ApiResponse.error(res, errorCode, err.message, statusCode);
    return;
  }

  // Default server error
  ApiResponse.internal(
    res,
    NODE_ENV === 'development' ? err.message : 'Internal server error'
  );
};


// Helper function to map HTTP status codes to error codes
const mapStatusCodeToErrorCode = (statusCode: number): ErrorCode => {
  switch (statusCode) {
    case HttpStatusCode.UNAUTHORIZED:
      return ErrorCode.UNAUTHORIZED;
    case HttpStatusCode.FORBIDDEN:
      return ErrorCode.FORBIDDEN;
    case HttpStatusCode.NOT_FOUND:
      return ErrorCode.RESOURCE_NOT_FOUND;
    case HttpStatusCode.CONFLICT:
      return ErrorCode.RESOURCE_CONFLICT;
    case HttpStatusCode.UNPROCESSABLE_ENTITY:
      return ErrorCode.VALIDATION_ERROR;
    case HttpStatusCode.TOO_MANY_REQUESTS:
      return ErrorCode.RATE_LIMIT_EXCEEDED;
    case HttpStatusCode.SERVICE_UNAVAILABLE:
      return ErrorCode.SERVICE_UNAVAILABLE;
    default:
      return ErrorCode.INTERNAL_SERVER_ERROR;
  }
};

export const createError = (
  message: string, 
  statusCode: number = HttpStatusCode.INTERNAL_SERVER_ERROR,
  code?: ErrorCode,
  isOperational: boolean = true
): CustomError => {
  const error = new Error(message) as CustomError;
  error.statusCode = statusCode;
  if (code) {
    error.code = code;
  }
  error.isOperational = isOperational;
  return error;
};

// Async error handler wrapper
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// Not found middleware
export const notFound = (req: Request, res: Response, next: NextFunction) => {
  return ApiResponse.notFound(res, 'Route', req.originalUrl);
};

// Setup global error handlers
export const setupGlobalErrorHandlers = () => {
  // Handle uncaught exceptions - log but don't exit immediately
  process.on('uncaughtException', (err: Error) => {
    console.error('🚨 Uncaught Exception:', err.name, err.message);
    console.error('Stack:', err.stack);
    console.error('Server continues running but this should be investigated');
    
    // Only exit if it's a critical error
    if (err.name === 'EADDRINUSE' || err.name === 'EACCES') {
      console.log('Critical error detected. Shutting down...');
      process.exit(1);
    }
  });

  // Handle unhandled promise rejections - log but continue
  process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
    console.error('🚨 Unhandled Rejection at:', promise);
    console.error('Reason:', reason);
    console.error('Server continues running but this should be investigated');
  });

  // Handle warnings
  process.on('warning', (warning: Error) => {
    console.warn('⚠️  Warning:', warning.name, warning.message);
  });

  // Handle SIGTERM - graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    process.exit(0);
  });

  // Handle SIGINT (Ctrl+C) - graceful shutdown
  process.on('SIGINT', () => {
    console.log('SIGINT received. Shutting down gracefully...');
    process.exit(0);
  });
};