import {
  createQuoteRequest,
  findQuoteRequestById,
  findAllQuoteRequests,
  updateQuoteRequestById,
  deleteQuoteRequestById,
  findQuoteRequestsByStatus,
  findQuoteRequestsByEmail,
} from '../../repositories';
import { QuoteRequestData, CreateQuoteRequestRequest, QuoteRequest } from '../../types';
import { createError } from '../../middleware/errorHandler';
import { HttpStatusCode, ErrorCode } from '../../types';
import { sendTeamNotification, sendCustomerConfirmation } from '../email';

export const createNewQuoteRequest = async (requestData: CreateQuoteRequestRequest) => {
  const { preferredDate, ...restData } = requestData;
  const quoteRequestData: QuoteRequestData = {
    ...restData,
    ...(preferredDate && { preferredDate: new Date(preferredDate) }),
  };

  const quoteRequest = await createQuoteRequest(quoteRequestData);
  
  // Convert QuoteRequestDocument to QuoteRequest for email functions
  const quoteRequestForEmails = quoteRequest.toJSON() as QuoteRequest;
  
  // Send notifications asynchronously
  try {
    await Promise.all([
      sendTeamNotification(quoteRequestForEmails),
      sendCustomerConfirmation(quoteRequestForEmails),
    ]);
  } catch (error) {
    console.error('Failed to send email notifications:', error);
    // Don't throw error - quote request was created successfully
  }
  
  return {
    id: quoteRequest.id,
    status: quoteRequest.status,
    fullName: quoteRequest.fullName,
    email: quoteRequest.email,
    createdAt: quoteRequest.createdAt,
  };
};

export const getQuoteRequestById = async (id: string) => {
  const quoteRequest = await findQuoteRequestById(id);
  
  if (!quoteRequest) {
    throw createError('Quote request not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return quoteRequest;
};

export const getAllQuoteRequests = async (page: number = 1, limit: number = 10, status?: string) => {
  const filter = status ? { status } : {};
  const { quoteRequests, total } = await findAllQuoteRequests(filter, page, limit);
  
  return {
    quoteRequests,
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

export const updateQuoteRequest = async (id: string, updates: Partial<QuoteRequestData>) => {
  const quoteRequest = await updateQuoteRequestById(id, updates);
  
  if (!quoteRequest) {
    throw createError('Quote request not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return quoteRequest;
};

export const deleteQuoteRequest = async (id: string) => {
  const quoteRequest = await deleteQuoteRequestById(id);
  
  if (!quoteRequest) {
    throw createError('Quote request not found', HttpStatusCode.NOT_FOUND, ErrorCode.RESOURCE_NOT_FOUND);
  }
  
  return { id, deletedAt: new Date().toISOString() };
};

export const getQuoteRequestsByStatus = async (status: string, page: number = 1, limit: number = 10) => {
  const { quoteRequests, total } = await findQuoteRequestsByStatus(status, page, limit);
  
  return {
    quoteRequests,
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

export const getQuoteRequestsByEmail = async (email: string) => {
  const quoteRequests = await findQuoteRequestsByEmail(email);
  return quoteRequests;
};