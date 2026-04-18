# Qutor API - Complete Endpoint Reference

## Quick Reference: Authorization Requirements

### Public Endpoints (No Authentication Required)
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | Login and get JWT token |

---

## Protected Endpoints by Role

### 🔑 Any Authenticated User
| Endpoint | Method | Role Required | Description |
|----------|--------|---------------|-------------|
| `/api/auth/profile` | GET | Any (Valid JWT) | Get current user profile |

---

### 👨‍💼 Admin Only Endpoints
| Endpoint | Method | Role | Description |
|----------|--------|------|-------------|
| `/api/auth/admin/all-users` | GET | Admin | Get all users in system |
| `/api/auth/admin/users-by-role` | GET | Admin | Get users grouped by role |
| `/api/auth/admin/user/{id}` | GET | Admin | Get specific user by ID |
| `/api/auth/users` | GET | Admin | Get all users (test) |
| `/api/auth/users/{role}` | GET | Admin | Get users by role (test) |
| `/api/auth/user/{email}` | GET | Admin | Get user by email (test) |
| `/api/auth/test-data` | GET | Admin | Get all test data |
| `/api/admin/students` | GET | Admin | Get all students |
| `/api/admin/teachers` | GET | Admin | Get all teachers |
| `/api/admin/generate-fee-voucher` | POST | Admin | Create fee record |
| `/api/admin/generate-result` | POST | Admin | Create result record |

---

### 👨‍🎓 Student Only Endpoints
| Endpoint | Method | Role | Description |
|----------|--------|------|-------------|
| `/api/students/profile` | GET | Student | Get own student profile |
| `/api/students/results` | GET | Student | Get own exam results |
| `/api/students/fees` | GET | Student | Get own fee vouchers |

---

### 👨‍🏫 Teacher Only Endpoints
| Endpoint | Method | Role | Description |
|----------|--------|------|-------------|
| `/api/teachers/profile` | GET | Teacher | Get own teacher profile |
| `/api/teachers/classes` | GET | Teacher | Get assigned classes |
| `/api/teachers/generate-paper` | POST | Teacher | Generate exam paper |

---

### 👨‍👩‍👧 Guardian Only Endpoints
| Endpoint | Method | Role | Description |
|----------|--------|------|-------------|
| `/api/guardians/profile` | GET | Guardian | Get own guardian profile |
| `/api/guardians/ward` | GET | Guardian | Get ward information |
| `/api/guardians/ward/results` | GET | Guardian | Get ward's results |
| `/api/guardians/ward/fees` | GET | Guardian | Get ward's fees |

---

## Authorization Middleware Stack

```
Request Flow:
1. Basic Auth Middleware (auth.js)
   - Validates JWT signature
   - Extracts user ID and role
   - Stores in req.user

2. Admin Auth Middleware (adminAuth.js)
   - Requires: role = 'admin'
   - Returns: 403 if not admin
   - Returns: 401 if no/invalid token

3. Role Auth Middleware (roleAuth.js)
   - Requires: role in allowedRoles
   - Returns: 403 if role not allowed
   - Returns: 401 if no/invalid token
```

---

## Response Status Codes

| Code | Meaning | When |
|------|---------|------|
| 200 | OK | Successful GET request |
| 201 | Created | Successful POST request |
| 401 | Unauthorized | Missing or invalid JWT token |
| 403 | Forbidden | Valid token but insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Server Error | Database or server error |

---

## Error Response Examples

### 401 Unauthorized
```json
{
  "message": "No token provided"
}
```
Or:
```json
{
  "message": "Invalid token"
}
```

### 403 Forbidden (Admin Required)
```json
{
  "message": "Admin access required"
}
```

### 403 Forbidden (Specific Roles Required)
```json
{
  "message": "Access denied. Required roles: student, teacher"
}
```

---

## Request Headers Required for Protected Endpoints

All protected endpoints require:
```
Authorization: Bearer {jwt_token}
Content-Type: application/json
```

Example:
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
     -H "Content-Type: application/json" \
     http://localhost:5000/api/students/profile
```

---

## Test Workflow

### 1. Register as Admin
```bash
POST /api/auth/register
{
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "admin123",
  "role": "admin"
}
```

### 2. Login as Admin
```bash
POST /api/auth/login
{
  "email": "admin@test.com",
  "password": "admin123",
  "role": "admin"
}
# Response: { "token": "eyJ...", "user": {...} }
```

### 3. Use Token to Test Admin Endpoint
```bash
GET /api/auth/test-data
Header: Authorization: Bearer eyJ...
# Response: All users organized by role
```

### 4. Register as Student
```bash
POST /api/auth/register
{
  "name": "Student User",
  "email": "student@test.com",
  "password": "student123",
  "role": "student"
}
```

### 5. Login as Student
```bash
POST /api/auth/login
{
  "email": "student@test.com",
  "password": "student123",
  "role": "student"
}
# Response: { "token": "eyJ...", "user": {...} }
```

### 6. Try Student Endpoint
```bash
GET /api/students/profile
Header: Authorization: Bearer {student-token}
# Response: Student's own profile
```

### 7. Try to Access Admin Endpoint with Student Token
```bash
GET /api/admin/students
Header: Authorization: Bearer {student-token}
# Response: 403 Admin access required
```

---

## Data Isolation Rules

| Role | Can See | Cannot See |
|------|---------|------------|
| Admin | All users, all data | Nothing - full access |
| Student | Own profile, own results, own fees | Other students' data, admin data |
| Teacher | Own profile, own classes, own papers | Other teachers' data, student data |
| Guardian | Own profile, ward's profile, ward's data | Other wards' data, all other data |

---

## Token Details

**Token Type**: JWT (JSON Web Token)
**Algorithm**: HS256
**Payload**:
```json
{
  "id": 1,
  "role": "student",
  "iat": 1234567890,
  "exp": (expires in 24 hours by default)
}
```

**Storage**: Client-side (localStorage recommended)
**Expiration**: 24 hours (configurable via JWT_SECRET settings)

---

## Swagger/OpenAPI Integration

All endpoints are documented in Swagger:
- Browse: `http://localhost:5000/api-docs`
- Download: `http://localhost:5000/api-docs-json`

Each endpoint shows:
- Authentication requirement (Bearer token)
- Request/response schema
- Possible error responses
- Required roles

---

## Security Best Practices

✅ **Token Handling**:
- Store in httpOnly cookies (production)
- Never expose in URL
- Include in Authorization header

✅ **Password Security**:
- Minimum 8 characters (enforce in frontend)
- Hashed with bcryptjs (10 rounds)
- Never transmit in response

✅ **Role Assignment**:
- Assigned only during registration
- Cannot be changed via API
- Must be changed directly in database

✅ **Admin Creation**:
- First admin created manually in database
- Subsequent admins created via register endpoint
- Admin endpoint access verified at middleware level
