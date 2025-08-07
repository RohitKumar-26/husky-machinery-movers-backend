import { UserModel, UserDocument, ApiAccessTokenModel, ApiAccessTokenDocument } from '../../models';
import { CreateUserRequest, UpdateUserRequest } from '../../types';
import crypto from 'crypto';

export const createUser = async (data: CreateUserRequest): Promise<UserDocument> => {
  const user = new UserModel(data);
  return await user.save();
};

export const findUserById = async (id: string): Promise<UserDocument | null> => {
  return await UserModel.findById(id);
};

export const findUserByEmail = async (email: string): Promise<UserDocument | null> => {
  return await UserModel.findOne({ email: email.toLowerCase() });
};

export const findAllUsers = async (
  filter: any = {},
  page: number = 1,
  limit: number = 10
): Promise<{ users: UserDocument[]; total: number }> => {
  const skip = (page - 1) * limit;
  
  const [users, total] = await Promise.all([
    UserModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    UserModel.countDocuments(filter),
  ]);

  return { users, total };
};

export const updateUserById = async (
  id: string,
  updates: UpdateUserRequest
): Promise<UserDocument | null> => {
  return await UserModel.findByIdAndUpdate(
    id,
    { ...updates, updatedAt: new Date() },
    { new: true, runValidators: true }
  );
};

export const deleteUserById = async (id: string): Promise<UserDocument | null> => {
  return await UserModel.findByIdAndDelete(id);
};

export const findActiveUsers = async (
  page: number = 1,
  limit: number = 10
): Promise<{ users: UserDocument[]; total: number }> => {
  return await findAllUsers({ isActive: true }, page, limit);
};

export const findUsersByRole = async (
  role: string,
  page: number = 1,
  limit: number = 10
): Promise<{ users: UserDocument[]; total: number }> => {
  return await findAllUsers({ role }, page, limit);
};

export const createApiAccessToken = async (
  userId: string,
  name: string = 'Login Token'
): Promise<{ token: ApiAccessTokenDocument; plainTextToken: string }> => {
  const plainTextToken = `hmm_${crypto.randomBytes(32).toString('hex')}`;
  const hashedToken = crypto.createHash('sha256').update(plainTextToken).digest('hex');
  
  const token = new ApiAccessTokenModel({
    token: hashedToken,
    userId,
    name,
    isActive: true,
  });
  
  await token.save();
  
  return { token, plainTextToken };
};

export const findApiAccessTokenByToken = async (plainTextToken: string): Promise<ApiAccessTokenDocument | null> => {
  const hashedToken = crypto.createHash('sha256').update(plainTextToken).digest('hex');
  return await ApiAccessTokenModel.findOne({ 
    token: hashedToken, 
    isActive: true 
  });
};

export const updateTokenLastUsed = async (tokenId: string): Promise<void> => {
  await ApiAccessTokenModel.findByIdAndUpdate(tokenId, {
    lastUsedAt: new Date(),
  });
};