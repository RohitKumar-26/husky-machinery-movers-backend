import { QuoteRequestModel, QuoteRequestDocument } from '../../models';
import { QuoteRequestData } from '../../types';

export const createQuoteRequest = async (data: QuoteRequestData): Promise<QuoteRequestDocument> => {
  const quoteRequest = new QuoteRequestModel(data);
  return await quoteRequest.save();
};

export const findQuoteRequestById = async (id: string): Promise<QuoteRequestDocument | null> => {
  return await QuoteRequestModel.findById(id);
};

export const findAllQuoteRequests = async (
  filter: any = {},
  page: number = 1,
  limit: number = 10
): Promise<{ quoteRequests: QuoteRequestDocument[]; total: number }> => {
  const skip = (page - 1) * limit;
  
  const [quoteRequests, total] = await Promise.all([
    QuoteRequestModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    QuoteRequestModel.countDocuments(filter),
  ]);

  return { quoteRequests, total };
};

export const updateQuoteRequestById = async (
  id: string,
  updates: Partial<QuoteRequestData>
): Promise<QuoteRequestDocument | null> => {
  return await QuoteRequestModel.findByIdAndUpdate(
    id,
    { ...updates, updatedAt: new Date() },
    { new: true, runValidators: true }
  );
};

export const deleteQuoteRequestById = async (id: string): Promise<QuoteRequestDocument | null> => {
  return await QuoteRequestModel.findByIdAndDelete(id);
};

export const findQuoteRequestsByStatus = async (
  status: string,
  page: number = 1,
  limit: number = 10
): Promise<{ quoteRequests: QuoteRequestDocument[]; total: number }> => {
  return await findAllQuoteRequests({ status }, page, limit);
};

export const findQuoteRequestsByEmail = async (email: string): Promise<QuoteRequestDocument[]> => {
  return await QuoteRequestModel.find({ email }).sort({ createdAt: -1 });
};