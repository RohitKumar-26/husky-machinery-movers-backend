import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";
import { SWAGGER_USERNAME, SWAGGER_PASSWORD, API_VERSION, BASE_URL } from '../env';

// Basic auth middleware for Swagger UI
const swaggerAuth = (req: any, res: any, next: any) => {
  const auth = req.headers.authorization;

  if (!auth) {
    res.setHeader("WWW-Authenticate", 'Basic realm="Swagger Documentation"');
    return res.status(401).send("Authentication required");
  }

  const [scheme, credentials] = auth.split(" ");

  if (scheme !== "Basic") {
    return res.status(401).send("Basic authentication required");
  }

  const [username, password] = Buffer.from(credentials, "base64").toString().split(":");

  const validUsername = SWAGGER_USERNAME;
  const validPassword = SWAGGER_PASSWORD;

  if (username === validUsername && password === validPassword) {
    next();
  } else {
    res.setHeader("WWW-Authenticate", 'Basic realm="Swagger Documentation"');
    res.status(401).send("Invalid credentials");
  }
};

export const setupSwagger = (app: Express): void => {
  const options: swaggerJSDoc.Options = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "Husky Machinery Movers APIs",
        version: API_VERSION,
        description: "TypeScript Node.js API with MongoDB and Mongoose",
        contact: {
          name: "API Support",
          email: "rohit.dev.2698@gmail.com",
        },
      },
      servers: [
        {
          url: BASE_URL,
          description: "Development server",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
        schemas: {
          SuccessResponse: {
            type: "object",
            properties: {
              success: {
                type: "boolean",
                example: true,
              },
              timestamp: {
                type: "string",
                format: "date-time",
                description: "Response timestamp",
              },
              requestId: {
                type: "string",
                description: "Unique request identifier",
              },
              version: {
                type: "string",
                description: "API version",
              },
              data: {
                type: "object",
                description: "Response data",
              },
              message: {
                type: "string",
                description: "Success message",
              },
              meta: {
                type: "object",
                description: "Additional metadata",
              },
            },
          },
          ErrorResponse: {
            type: "object",
            properties: {
              success: {
                type: "boolean",
                example: false,
              },
              timestamp: {
                type: "string",
                format: "date-time",
                description: "Response timestamp",
              },
              requestId: {
                type: "string",
                description: "Unique request identifier",
              },
              version: {
                type: "string",
                description: "API version",
              },
              error: {
                type: "object",
                properties: {
                  code: {
                    type: "string",
                    description: "Error code",
                  },
                  message: {
                    type: "string",
                    description: "Error message",
                  },
                  details: {
                    type: "object",
                    description: "Error details",
                  },
                  field: {
                    type: "string",
                    description: "Field that caused the error",
                  },
                },
              },
              message: {
                type: "string",
                description: "Error message",
              },
            },
          },
          PaginationMeta: {
            type: "object",
            properties: {
              page: {
                type: "number",
                description: "Current page",
              },
              limit: {
                type: "number",
                description: "Items per page",
              },
              total: {
                type: "number",
                description: "Total items",
              },
              pages: {
                type: "number",
                description: "Total pages",
              },
              hasNext: {
                type: "boolean",
                description: "Has next page",
              },
              hasPrev: {
                type: "boolean",
                description: "Has previous page",
              },
            },
          },
          ListResponse: {
            type: "object",
            properties: {
              success: {
                type: "boolean",
                example: true,
              },
              timestamp: {
                type: "string",
                format: "date-time",
                description: "Response timestamp",
              },
              requestId: {
                type: "string",
                description: "Unique request identifier",
              },
              version: {
                type: "string",
                description: "API version",
              },
              data: {
                type: "array",
                description: "List of items",
              },
              message: {
                type: "string",
                description: "Success message",
              },
              meta: {
                type: "object",
                properties: {
                  pagination: {
                    $ref: "#/components/schemas/PaginationMeta",
                  },
                  filters: {
                    type: "object",
                    description: "Applied filters",
                  },
                  sort: {
                    type: "object",
                    properties: {
                      field: {
                        type: "string",
                        description: "Sort field",
                      },
                      order: {
                        type: "string",
                        enum: ["asc", "desc"],
                        description: "Sort order",
                      },
                    },
                  },
                },
              },
            },
          },
          ValidationError: {
            type: "object",
            properties: {
              field: {
                type: "string",
                description: "Field name",
              },
              message: {
                type: "string",
                description: "Validation error message",
              },
              code: {
                type: "string",
                description: "Error code",
              },
              value: {
                type: "string",
                description: "Invalid value",
              },
            },
          },
        },
      },
      security: [
        {
          bearerAuth: [],
        },
      ],
    },
    apis: ["./src/docs/swagger/*.yaml", "./src/routes/**/*.ts", "./src/controllers/**/*.ts", "./src/models/**/*.ts"],
  };

  const specs = swaggerJSDoc(options);

  app.use(
    "/api-docs",
    swaggerAuth,
    swaggerUi.serve,
    swaggerUi.setup(specs, {
      explorer: true,
      customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info .title { color: #3b4151; }
      .swagger-ui .scheme-container { background: #f7f7f7; padding: 10px; margin: 10px 0; border-radius: 4px; }
    `,
      customSiteTitle: "Husky Machinery Movers APIs Documentation",
      swaggerOptions: {
        docExpansion: "none",
        filter: true,
        showRequestHeaders: true,
        defaultModelsExpandDepth: 2,
        defaultModelExpandDepth: 2,
        persistAuthorization: true,
      },
    })
  );
};