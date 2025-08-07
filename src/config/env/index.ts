import dotenv from "dotenv";

// Configure environment variables - this should be imported first in any file that needs env vars
dotenv.config();

// Environment configuration
export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: process.env.PORT || "3000",

  // Database
  MONGODB_URI: process.env.MONGODB_URI || "mongodb://localhost:27017/method-platform",

  // AWS
  AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID || "",
  AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY || "",
  AWS_REGION: process.env.AWS_REGION || "us-east-1",
  AWS_S3_BUCKET: process.env.AWS_S3_BUCKET || "method-platform-uploads",

  // API
  API_VERSION: process.env.API_VERSION || "1.0.0",
  BASE_URL: process.env.BASE_URL || "http://localhost:3000",

  // CORS
  CORS_ORIGIN: process.env.CORS_ORIGIN || "*",

  // Slack
  SLACK_WEBHOOK_URL: process.env.SLACK_WEBHOOK_URL || "",

  // Email
  SMTP_SERVICE: process.env.SMTP_SERVICE || "gmail",
  EMAIL_USER: process.env.EMAIL_USER || "",
  EMAIL_PASS: process.env.EMAIL_PASS || "",
  SMTP_PASS: process.env.SMTP_PASS || "",
  EMAIL_FROM: process.env.EMAIL_FROM || "",
  TEAM_EMAIL: process.env.TEAM_EMAIL || "",


  SWAGGER_USERNAME: process.env.SWAGGER_USERNAME || "",
  SWAGGER_PASSWORD: process.env.SWAGGER_PASSWORD || "",
  // Other
  // Validation helpers
  isDevelopment: () => process.env.NODE_ENV === "development",
  isProduction: () => process.env.NODE_ENV === "production",
  isTest: () => process.env.NODE_ENV === "test",

  // Required environment variables validation
  validateRequired: () => {
    const required = [
      "MONGODB_URI",

      // "AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_S3_BUCKET"
    ];

    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
    }
  },
};

// Export individual environment variables for convenience
export const {
  NODE_ENV,
  PORT,
  MONGODB_URI,
  AWS_ACCESS_KEY_ID,
  AWS_SECRET_ACCESS_KEY,
  AWS_REGION,
  AWS_S3_BUCKET,
  API_VERSION,
  BASE_URL,
  CORS_ORIGIN,
  SLACK_WEBHOOK_URL,
  SMTP_SERVICE,
  EMAIL_USER,
  EMAIL_PASS,
  SMTP_PASS,
  EMAIL_FROM,
  TEAM_EMAIL,
  SWAGGER_USERNAME,
  SWAGGER_PASSWORD,
} = env;
