import { Response } from "express";
import {
  PaginationMeta,
  ResponseMeta,
  HttpStatusCode,
  ErrorCode,
  SuccessMessage,
  ValidationError,
} from "../../types/responses";
import { v4 as uuidv4 } from "uuid";

const generateRequestId = (): string => {
  return uuidv4();
};

const getCurrentTimestamp = (): string => {
  return new Date().toISOString();
};

const createBaseResponse = (success: boolean, requestId?: string) => ({
  success,
  timestamp: getCurrentTimestamp(),
  requestId: requestId || generateRequestId(),
  version: process.env.API_VERSION || "1.0.0",
});

export const sendSuccessResponse = <T>(
  res: Response,
  data: T,
  message?: string,
  statusCode: HttpStatusCode = HttpStatusCode.OK,
  meta?: ResponseMeta
): Response => {
  const response = {
    ...createBaseResponse(true),
    data,
    message,
    meta,
  };

  return res.status(statusCode).json(response);
};

export const sendListResponse = <T>(
  res: Response,
  data: T[],
  pagination: PaginationMeta,
  message?: string,
  filters?: Record<string, any>,
  sort?: { field: string; order: "asc" | "desc" }
): Response => {
  const response = {
    ...createBaseResponse(true),
    data,
    message: message || SuccessMessage.DATA_RETRIEVED,
    meta: {
      pagination,
      ...(filters && { filters }),
      ...(sort && { sort }),
    },
  };

  return res.status(HttpStatusCode.OK).json(response);
};

export const sendCreatedResponse = <T>(res: Response, data: T, message: string = SuccessMessage.OPERATION_SUCCESSFUL): Response => {
  const response = {
    ...createBaseResponse(true),
    data,
    message,
  };

  return res.status(HttpStatusCode.CREATED).json(response);
};

export const sendUpdatedResponse = <T>(res: Response, data: T, message: string = SuccessMessage.OPERATION_SUCCESSFUL): Response => {
  const response = {
    ...createBaseResponse(true),
    data,
    message,
  };

  return res.status(HttpStatusCode.OK).json(response);
};

export const sendDeletedResponse = (
  res: Response,
  message: string = SuccessMessage.OPERATION_SUCCESSFUL,
  data?: { id: string; deletedAt: string }
): Response => {
  const response = {
    ...createBaseResponse(true),
    message,
    ...(data && { data }),
  };

  return res.status(HttpStatusCode.OK).json(response);
};

export const sendNoContentResponse = (res: Response): Response => {
  return res.status(HttpStatusCode.NO_CONTENT).send();
};

export const sendBulkOperationResponse = <T>(
  res: Response,
  data: T,
  totalProcessed: number,
  successful: number,
  failed: number,
  errors?: Array<{ index: number; id?: string; error: string }>,
  message: string = SuccessMessage.OPERATION_SUCCESSFUL
): Response => {
  const response = {
    ...createBaseResponse(true),
    data,
    message,
    meta: {
      totalProcessed,
      successful,
      failed,
      ...(errors && { errors }),
    },
  };

  return res.status(HttpStatusCode.OK).json(response);
};

export const sendErrorResponse = (
  res: Response,
  code: ErrorCode,
  message: string,
  statusCode: HttpStatusCode = HttpStatusCode.INTERNAL_SERVER_ERROR,
  details?: any,
  field?: string
): Response => {
  const response = {
    ...createBaseResponse(false),
    error: {
      code,
      message,
      ...(details && { details }),
      ...(field && { field }),
      ...(process.env.NODE_ENV === "development" && details?.stack && { stack: details.stack }),
    },
    message,
  };

  return res.status(statusCode).json(response);
};

export const sendValidationErrorResponse = (res: Response, errors: ValidationError[], message: string = "Validation failed"): Response => {
  const response = {
    ...createBaseResponse(false),
    error: {
      code: ErrorCode.VALIDATION_ERROR,
      message,
      details: errors,
    },
  };

  return res.status(HttpStatusCode.UNPROCESSABLE_ENTITY).json(response);
};

export const sendNotFoundResponse = (res: Response, resource: string = "Resource", id?: string): Response => {
  const message = id ? `${resource} with ID '${id}' not found` : `${resource} not found`;

  return sendErrorResponse(res, ErrorCode.RESOURCE_NOT_FOUND, message, HttpStatusCode.NOT_FOUND);
};

export const sendUnauthorizedResponse = (res: Response, message: string = "Authentication required"): Response => {
  return sendErrorResponse(res, ErrorCode.UNAUTHORIZED, message, HttpStatusCode.UNAUTHORIZED);
};

export const sendForbiddenResponse = (res: Response, message: string = "Insufficient permissions"): Response => {
  return sendErrorResponse(res, ErrorCode.FORBIDDEN, message, HttpStatusCode.FORBIDDEN);
};

export const sendConflictResponse = (res: Response, message: string, details?: any): Response => {
  return sendErrorResponse(res, ErrorCode.RESOURCE_CONFLICT, message, HttpStatusCode.CONFLICT, details);
};

export const sendBadRequestResponse = (res: Response, message: string = "Bad request", details?: any): Response => {
  return sendErrorResponse(res, ErrorCode.INVALID_INPUT, message, HttpStatusCode.BAD_REQUEST, details);
};

export const sendInternalErrorResponse = (res: Response, message: string = "Internal server error", details?: any): Response => {
  return sendErrorResponse(res, ErrorCode.INTERNAL_SERVER_ERROR, message, HttpStatusCode.INTERNAL_SERVER_ERROR, details);
};

export const sendServiceUnavailableResponse = (res: Response, message: string = "Service temporarily unavailable"): Response => {
  return sendErrorResponse(res, ErrorCode.SERVICE_UNAVAILABLE, message, HttpStatusCode.SERVICE_UNAVAILABLE);
};

export const createPaginationMeta = (page: number, limit: number, total: number): PaginationMeta => {
  const pages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
};

export const parsePaginationQuery = (query: any): { page: number; limit: number; skip: number } => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const ApiResponse = {
  // Success responses
  success: sendSuccessResponse,
  list: sendListResponse,
  created: sendCreatedResponse,
  updated: sendUpdatedResponse,
  deleted: sendDeletedResponse,
  noContent: sendNoContentResponse,
  bulkOperation: sendBulkOperationResponse,

  // Error responses
  error: sendErrorResponse,
  validation: sendValidationErrorResponse,
  notFound: sendNotFoundResponse,
  unauthorized: sendUnauthorizedResponse,
  forbidden: sendForbiddenResponse,
  conflict: sendConflictResponse,
  badRequest: sendBadRequestResponse,
  internal: sendInternalErrorResponse,
  serviceUnavailable: sendServiceUnavailableResponse,

  // Utilities
  pagination: {
    create: createPaginationMeta,
    parseQuery: parsePaginationQuery,
  },
};

export default ApiResponse;
