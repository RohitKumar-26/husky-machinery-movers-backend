import { S3Client } from '@aws-sdk/client-s3';
import { AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, AWS_S3_BUCKET } from '../env';

// AWS S3 Configuration
export const awsConfig = {
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
  },
  requestHandler: {
    requestTimeout: 10000, // 10 seconds timeout
    httpsAgent: {
      timeout: 10000,
    },
  },
  maxAttempts: 3,
};

// S3 Client instance
export const s3Client = new S3Client(awsConfig);

// S3 Bucket Configuration
export const s3Config = {
  bucket: AWS_S3_BUCKET,
  region: AWS_REGION,
  contractImagePath: 'contracts/property-images/',
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
};

// Validate AWS configuration
export const validateAwsConfig = (): void => {
  const requiredEnvVars = {
    AWS_ACCESS_KEY_ID,
    AWS_SECRET_ACCESS_KEY,
    AWS_S3_BUCKET,
    AWS_REGION
  };

  const missingVars = Object.entries(requiredEnvVars)
    .filter(([key, value]) => !value)
    .map(([key]) => key);
  
  if (missingVars.length > 0) {
    throw new Error(`Missing required AWS environment variables: ${missingVars.join(', ')}`);
  }
};

// Generate S3 key for contract property images
export const generateS3Key = (contractId: string, filename: string): string => {
  const timestamp = Date.now();
  const ext = filename.split('.').pop();
  const name = filename.split('.').slice(0, -1).join('.');
  return `${s3Config.contractImagePath}${contractId}/${timestamp}_${name}.${ext}`;
};

// Generate public S3 URL
export const getS3Url = (key: string): string => {
  return `https://${s3Config.bucket}.s3.${s3Config.region}.amazonaws.com/${key}`;
};

// Test S3 connection - delegated to service
export const testS3Connection = async (): Promise<boolean> => {
  // Import dynamically to avoid circular dependency
  const { testS3Connection: serviceTestConnection } = await import('../../services/aws/s3');
  return serviceTestConnection();
};