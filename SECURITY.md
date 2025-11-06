# Security Documentation

## Security Controls Implementation

### 1. Authentication & Authorization

**JWT Authentication**
- Access tokens with 2-hour expiration
- Payload contains user ID and role
- Secure token verification middleware
- Tokens required for protected endpoints

**Role-Based Access Control (RBAC)**
- Two roles: `user` and `admin`
- Resource ownership validation
- Admin-only operations clearly defined
- Granular permission checking

### 2. Password Security

**BCrypt Hashing**
- Salt rounds: 10
- Automatic password hashing on user creation
- Secure password comparison
- Password never exposed in API responses

### 3. Input Validation & Sanitization

**Express Validator**
- Email format validation
- Password length requirements (minimum 8 characters)
- String length limits enforced
- Data type validation
- HTML sanitization and trimming

### 4. Rate Limiting

**Global Rate Limiting**
- 100 requests per minute per IP
- Applied to all endpoints

**Authentication Rate Limiting**
- 10 login attempts per 15 minutes per IP
- Prevents brute force attacks
- Skip successful requests counter

### 5. CORS Configuration

**Restricted Origins**
- Allowlist: `http://localhost:5173` only
- Credentials disabled for security
- Preflight request handling

### 6. HTTP Security Headers

**Helmet Middleware**
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security
- X-XSS-Protection

### 7. Error Handling

**Safe Error Messages**
- Generic error messages in production
- No stack traces exposed in production
- Detailed errors only in development
- Consistent error response format

### 8. Request Logging

**Morgan Logging**
- Combined log format
- All HTTP requests logged
- Audit trail for security monitoring

### 9. Database Security

**Mongoose Configuration**
- Strict query mode enabled
- Input sanitization at schema level
- Unique constraints on sensitive fields
- Proper indexing for performance

## Manual Security Verification Steps

### 1. Authentication Testing

**Test JWT Token Validation**
```bash
# Test without token
curl http://localhost:3000/api/recipes -X POST
# Expected: 401 Unauthorized

# Test with invalid token
curl -H "Authorization: Bearer invalid_token" http://localhost:3000/api/recipes -X POST
# Expected: 401 Invalid access token

# Test with expired token
curl -H "Authorization: Bearer EXPIRED_TOKEN" http://localhost:3000/api/recipes -X POST
# Expected: 401 Invalid access token
```

### 2. Role-Based Access Control

**Test Admin-Only Endpoints**
```bash
# Login as regular user
curl -X POST http://localhost:3000/api/auth/login \
  -d '{"email":"user@example.com","password":"password123"}' \
  -H "Content-Type: application/json"

# Try to delete recipe (admin only)
curl -X DELETE http://localhost:3000/api/recipes/RECIPE_ID \
  -H "Authorization: Bearer USER_TOKEN"
# Expected: 403 Insufficient permissions
```

### 3. Rate Limiting Verification

**Test Authentication Rate Limit**
```bash
# Make 11 rapid login requests with wrong password
for i in {1..11}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -d '{"email":"user@example.com","password":"wrong"}' \
    -H "Content-Type: application/json"
done
# Expected: 11th request returns 429 Too Many Requests
```

**Test Global Rate Limit**
```bash
# Make 101 rapid requests to any endpoint
for i in {1..101}; do
  curl http://localhost:3000/api/status
done
# Expected: 101st request returns 429 Too Many Requests
```

### 4. Input Validation Testing

**Test Email Validation**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"invalid-email","password":"password123","name":"Test"}' \
  -H "Content-Type: application/json"
# Expected: 422 Validation failed
```

**Test Password Requirements**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"test@example.com","password":"short","name":"Test"}' \
  -H "Content-Type: application/json"
# Expected: 422 Password must be at least 8 characters
```

### 5. CORS Policy Testing

**Test Unauthorized Origin**
```bash
curl -H "Origin: http://malicious-site.com" \
  -H "Access-Control-Request-Method: POST" \
  -X OPTIONS http://localhost:3000/api/status
# Expected: CORS headers should not allow the origin
```

### 6. SQL Injection Prevention

**Test NoSQL Injection**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -d '{"email":{"$ne":null},"password":{"$ne":null}}' \
  -H "Content-Type: application/json"
# Expected: 422 Validation failed (email format invalid)
```

### 7. Password Hash Exposure

**Verify Password Never Returned**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"test@example.com","password":"password123","name":"Test"}' \
  -H "Content-Type: application/json"
# Expected: Response should not contain password field
```

### 8. Error Information Disclosure

**Test Error Message Safety**
```bash
# In production environment
curl http://localhost:3000/api/nonexistent
# Expected: Generic error message without stack trace

# Test with invalid MongoDB ObjectId
curl http://localhost:3000/api/recipes/invalid_id
# Expected: 400 Invalid resource ID (no MongoDB details)
```

## Security Checklist

- [ ] JWT tokens expire appropriately (2 hours)
- [ ] Passwords are hashed with bcrypt
- [ ] Rate limiting is active and enforced
- [ ] CORS is restricted to allowed origins
- [ ] Input validation prevents injection attacks
- [ ] Error messages don't leak sensitive information
- [ ] Admin operations require admin role
- [ ] Authentication is required for protected routes
- [ ] Password hashes are never exposed in responses
- [ ] Security headers are present in responses
- [ ] Request logging is enabled for audit trails
- [ ] Database queries are parameterized/escaped

## Recommended Production Enhancements

1. **HTTPS Enforcement**: Deploy with SSL/TLS certificates
2. **Environment Secrets**: Use secure secret management
3. **Database Connection**: Use authenticated MongoDB with SSL
4. **API Documentation**: Consider rate limit headers in responses
5. **Monitoring**: Implement security event monitoring
6. **Backup Strategy**: Regular encrypted database backups
7. **Dependency Updates**: Regular security vulnerability scanning