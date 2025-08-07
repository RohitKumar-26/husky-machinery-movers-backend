# API Documentation Structure

This directory contains the Swagger/OpenAPI documentation for the Method APIs, organized in a modular and maintainable structure.

## Structure

```
src/docs/swagger/
├── common.yaml         # Reusable components, parameters, responses
├── user.yaml          # User-related endpoints
├── vendors.yaml       # Vendor-related endpoints
└── README.md          # This file
```

## Benefits of Separated Documentation

### 1. **Clean Route Files**
- Route files focus only on business logic
- No massive inline documentation cluttering the code
- Easier to read and maintain

### 2. **Reusable Components**
- Common parameters, responses, and schemas defined once
- DRY principle applied to documentation
- Consistent API documentation across endpoints

### 3. **Easy Maintenance**
- Documentation updates don't require touching route files
- Can be edited by non-developers (technical writers)
- Version control shows only documentation changes

### 4. **Better Organization**
- Each resource/domain has its own documentation file
- Easy to find and update specific endpoint documentation
- Scalable as the API grows

## Usage Examples

### Adding New Endpoints

1. **Create or update the appropriate YAML file** (e.g., `user.yaml`)
2. **Use common components** from `common.yaml`:
   ```yaml
   parameters:
     - $ref: '#/components/parameters/PageParam'
     - $ref: '#/components/parameters/LimitParam'
   
   responses:
     400:
       $ref: '#/components/responses/BadRequest'
     401:
       $ref: '#/components/responses/Unauthorized'
   ```

3. **Add route without documentation** in TypeScript:
   ```typescript
   // Clean, focused route definition
   router.get('/users', hasPermission('users', 'read'), getAllUsers);
   router.post('/users', hasPermission('users', 'create'), createUser);
   ```

### Reusing Common Patterns

Instead of repeating documentation, reference common components:

```yaml
# Instead of repeating this everywhere:
parameters:
  - in: query
    name: page
    schema:
      type: integer
      minimum: 1
      default: 1
    description: Page number

# Use this:
parameters:
  - $ref: '#/components/parameters/PageParam'
```

### Error Response Consistency

All endpoints can use standardized error responses:

```yaml
responses:
  400:
    $ref: '#/components/responses/BadRequest'
  401:
    $ref: '#/components/responses/Unauthorized'
  403:
    $ref: '#/components/responses/Forbidden'
  404:
    $ref: '#/components/responses/NotFound'
```

## Configuration

The Swagger configuration automatically picks up all YAML files:

```typescript
apis: [
  './src/docs/swagger/*.yaml',  // All documentation files
  './src/routes/**/*.ts',       // Any inline docs (if needed)
],
```

## Best Practices

1. **Use descriptive summaries and descriptions**
2. **Include realistic examples in request/response schemas**
3. **Reference common components instead of duplicating**
4. **Group endpoints by logical resources/domains**
5. **Keep authentication and authorization requirements clear**
6. **Document all possible HTTP status codes**

## File Naming Convention

- `common.yaml` - Shared components, parameters, responses
- `{resource}.yaml` - Resource-specific endpoints (e.g., `user.yaml`, `vendors.yaml`)
- Use lowercase and kebab-case for multi-word resources

This structure makes the API documentation maintainable, scalable, and developer-friendly while keeping the actual route files clean and focused on business logic.