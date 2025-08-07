export interface ApiAccessToken {
  id: string;
  token: string;
  userId: string;
  name: string;
  isActive: boolean;
  lastUsedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateApiAccessTokenRequest {
  name: string;
  userId: string;
}

export interface UpdateApiAccessTokenRequest {
  name?: string;
  isActive?: boolean;
}

export interface ApiAccessTokenData extends Omit<ApiAccessToken, 'id' | 'createdAt' | 'updatedAt'> {}

export interface ApiAccessTokenResponse {
  id: string;
  token: string;
  name: string;
  isActive: boolean;
  lastUsedAt?: Date;
  createdAt: Date;
}