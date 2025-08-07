import { Request, Response } from 'express';
import { createNewQuoteRequest } from '../../services';
import { ApiResponse } from '../../utils';
import { CreateQuoteRequestRequest } from '../../types';
import { asyncHandler } from '../../middleware';

export const createQuoteRequest = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const requestData: CreateQuoteRequestRequest = req.body;
    
    const quoteRequest = await createNewQuoteRequest(requestData);
    
    ApiResponse.created(
      res,
      quoteRequest,
      'Quote request submitted successfully. We will contact you soon with a quote.'
    );
  }
);