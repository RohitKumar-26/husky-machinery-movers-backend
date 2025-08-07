import { config } from 'dotenv';
import { validateAwsConfig, s3Client, s3Config } from '../config/aws';
import { ListObjectsV2Command } from '@aws-sdk/client-s3';

// Load environment variables
config();

/**
 * Test script to validate AWS S3 connection and configuration
 */
async function testS3Connection() {
  console.log('🔍 Testing AWS S3 Connection...\n');

  try {
    // Step 1: Validate configuration
    console.log('1. Validating AWS configuration...');
    validateAwsConfig();
    console.log('✅ AWS configuration is valid\n');

    // Step 2: Display configuration (without sensitive data)
    console.log('2. S3 Configuration:');
    console.log(`   - Bucket: ${s3Config.bucket}`);
    console.log(`   - Region: ${s3Config.region}`);
    console.log(`   - Contract Images Path: ${s3Config.contractImagePath}`);
    console.log(`   - Max File Size: ${s3Config.maxFileSize / (1024 * 1024)}MB`);
    console.log(`   - Allowed Types: ${s3Config.allowedTypes.join(', ')}\n`);

    // Step 3: Test bucket access
    console.log('3. Testing bucket access...');
    const listCommand = new ListObjectsV2Command({
      Bucket: s3Config.bucket,
      MaxKeys: 1, // Just list 1 object to test access
    });

    const response = await s3Client.send(listCommand);
    console.log('✅ Successfully connected to S3 bucket');
    console.log(`   - Bucket exists and is accessible`);
    console.log(`   - Object count (sample): ${response.KeyCount || 0}\n`);

    // Step 4: Test contract images path
    console.log('4. Testing contract images path...');
    const contractPathCommand = new ListObjectsV2Command({
      Bucket: s3Config.bucket,
      Prefix: s3Config.contractImagePath,
      MaxKeys: 5,
    });

    const contractPathResponse = await s3Client.send(contractPathCommand);
    console.log(`✅ Contract images path accessible`);
    console.log(`   - Objects in path: ${contractPathResponse.KeyCount || 0}`);
    
    if (contractPathResponse.Contents && contractPathResponse.Contents.length > 0) {
      console.log(`   - Sample objects:`);
      contractPathResponse.Contents.forEach((obj, index) => {
        console.log(`     ${index + 1}. ${obj.Key} (${obj.Size} bytes)`);
      });
    }

    console.log('\n🎉 All tests passed! S3 is ready for file uploads.');

  } catch (error: any) {
    console.error('\n❌ S3 Connection Test Failed:');
    console.error(`   Error: ${error.message}`);
    
    if (error.code) {
      console.error(`   Error Code: ${error.code}`);
    }

    // Provide helpful troubleshooting tips
    console.log('\n🔧 Troubleshooting Tips:');
    console.log('   1. Check your AWS credentials in .env file');
    console.log('   2. Verify the S3 bucket exists and you have access');
    console.log('   3. Ensure your AWS user has S3 permissions');
    console.log('   4. Check if the AWS region is correct');
    console.log('   5. Verify your AWS access key and secret are valid');

    process.exit(1);
  }
}

// Run the test
if (require.main === module) {
  testS3Connection();
}

export { testS3Connection };