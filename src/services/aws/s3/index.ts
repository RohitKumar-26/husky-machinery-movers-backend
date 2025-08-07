import { S3Client, HeadBucketCommand } from '@aws-sdk/client-s3';
import { awsConfig, s3Config } from '../../../config/aws';

export const testS3Connection = async (): Promise<boolean> => {
  try {
    const s3Client = new S3Client(awsConfig);

    // Test connection by checking if bucket exists
    await s3Client.send(new HeadBucketCommand({ Bucket: s3Config.bucket }));
    
    console.log('✅ S3 connection test successful');
    return true;
  } catch (error) {
    console.error('❌ S3 connection test failed:', error);
    return false;
  }
};