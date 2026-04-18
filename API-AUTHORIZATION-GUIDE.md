# Qutor API Authorization & Endpoints Documentation

## Authentication Flow

1. **Registration**: `POST /api/auth/register`
   - Public endpoint (no auth required)
   - Creates user in both `users` and role-specific table
   - Returns: Success message

2. **Login**: `POST /api/auth/login`
   - Public endpoint (no auth required)
   - Returns JWT token and user object
   - Token format: `Authorization: Bearer {token}`

## Authorization Types

### 1. **Admin Authorization** (`adminAuth` middleware)
- Validates JWT token
- Checks if user role = 'admin'
- Returns 403 if role is not admin
- Returns 401 if token is invalid/missing

### 2. **Role-Based Authorization** (`roleAuth` middleware)
- Validates JWT token
- Checks if user role is in allowed roles array
- Returns 403 if role not allowed
- Returns 401 if token is invalid/missing
- Usage: `roleAuth(['student'])`, `roleAuth(['teacher'])`, etc.

## Protected Endpoints

### Auth Routes (`/api/auth`)

#### Authenticated User Endpoints (any authenticated user)
- `GET /api/auth/profile` - Get current user profile
  - Requires: Valid JWT token
  - Returns: User id, name, email, role, created_at

#### Admin-Only Endpoints (role = 'admin')
- `GET /api/auth/admin/all-users` - Get all users
  - Requires: Admin role
  - Returns: { total: number, users: [...] }

- `GET /api/auth/admin/users-by-role` - Get users organized by role
  - Requires: Admin role
  - Returns: { totalUsers: number, byRole: { students: [...], teachers: [...], etc } }

- `GET /api/auth/admin/user/{id}` - Get specific user
  - Requires: Admin role
  - Returns: User object

#### Testing Endpoints (Admin-only)
- `GET /api/auth/users` - Get all users
  - Requires: Admin role
  - Returns: Array of users

- `GET /api/auth/users/{role}` - Get users by role
  - Requires: Admin role
  - Params: role (admin|teacher|student|guardian)
  - Returns: Array of users with specified role

- `GET /api/auth/user/{email}` - Get user by email
  - Requires: Admin role
  - Returns: User object

- `GET /api/auth/test-data` - Get complete test data
  - Requires: Admin role
  - Returns: All users organized by role with counts

### Admin Routes (`/api/admin`)

All require: **Admin role** (uses `adminAuth` middleware)

- `GET /api/admin/students` - Get all students
  - Returns: Array of all student records

- `GET /api/admin/teachers` - Get all teachers
  - Returns: Array of all teacher records

- `POST /api/admin/generate-fee-voucher`
  - Body: { studentId, amount, dueDate }
  - Creates fee record for student

- `POST /api/admin/generate-result`
  - Body: { studentId, subject, marks }
  - Creates result record for student

### Student Routes (`/api/students`)

All require: **Student role** (uses `roleAuth(['student'])`)

- `GET /api/students/profile` - Get own student profile
  - Returns: Student record for authenticated user
  - Only sees their own data

- `GET /api/students/results` - Get own results
  - Returns: Result records for authenticated student
  - Only sees their own results

- `GET /api/students/fees` - Get own fee vouchers
  - Returns: Fee records for authenticated student
  - Only sees their own fees

### Teacher Routes (`/api/teachers`)

All require: **Teacher role** (uses `roleAuth(['teacher'])`)

- `GET /api/teachers/profile` - Get own teacher profile
  - Returns: Teacher record for authenticated user
  - Only sees their own data

- `GET /api/teachers/classes` - Get assigned classes
  - Returns: Classes assigned to authenticated teacher
  - Only sees their assigned classes

- `POST /api/teachers/generate-paper` - Generate exam paper
  - Body: { subject, questions }
  - Creates paper record for teacher

### Guardian Routes (`/api/guardians`)

All require: **Guardian role** (uses `roleAuth(['guardian'])`)

- `GET /api/guardians/profile` - Get own guardian profile
  - Returns: Guardian record for authenticated user
  - Only sees their own data

- `GET /api/guardians/ward` - Get ward information
  - Returns: Student record of ward
  - Only sees their assigned ward's data

- `GET /api/guardians/ward/results` - Get ward results
  - Returns: Result records for ward
  - Only sees ward's results

- `GET /api/guardians/ward/fees` - Get ward fees
  - Returns: Fee records for ward
  - Only sees ward's fees

## Error Responses

### 401 Unauthorized
```json
{
  "message": "No token provided" | "Invalid token"
}
```
Scenarios:
- Missing Authorization header
- Invalid JWT signature
- Expired token

### 403 Forbidden
```json
{
  "message": "Admin access required" | "Access denied. Required roles: student, teacher, etc"
}
```
Scenarios:
- User role doesn't match requirement
- Admin endpoint accessed by non-admin

### 404 Not Found
```json
{
  "message": "User not found" | "Student profile not found" | etc
}
```

### 500 Server Error
```json
{
  "message": "Server error: {error message}"
}
```

## Testing with Curl Examples

### 1. Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
```

### 2. Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123",
    "role": "student"
  }'
# Response includes token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 3. Use Token to Access Protected Endpoint
```bash
curl -X GET http://localhost:5000/api/students/profile \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

### 4. Try Admin Endpoint with Student Token (Should Fail)
```bash
curl -X GET http://localhost:5000/api/admin/students \
  -H "Authorization: Bearer {student-token}"
# Response: 403 Admin access required
```

### 5. Admin Tests
```bash
# Register admin user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "adminpass123",
    "role": "admin"
  }'

# Login as admin
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "adminpass123",
    "role": "admin"
  }'

# Get all users (as admin)
curl -X GET http://localhost:5000/api/auth/admin/all-users \
  -H "Authorization: Bearer {admin-token}"
```

## Swagger/OpenAPI Testing

1. Open browser: `http://localhost:5000/api-docs`
2. All endpoints listed with security requirements
3. Click "Authorize" button and paste JWT token
4. Try endpoints directly from Swagger UI

## Key Security Features

✅ **JWT Token-Based**: Stateless authentication
✅ **Role-Based Access Control**: Users can only access endpoints for their role
✅ **Data Isolation**: Users see only their own data
✅ **Admin Override**: Admins can see all data
✅ **Middleware Validation**: Authentication checked at middleware level
✅ **Detailed Logging**: All auth attempts logged to console
✅ **Swagger Documentation**: Security requirements visible in API docs

## Implementation Notes

- **Token Storage**: Clients should store JWT token in localStorage/sessionStorage
- **Token Refresh**: Current implementation doesn't include refresh tokens (for production, consider adding)
- **Password Security**: Passwords hashed with bcryptjs (10 salt rounds)
- **Role Values**: admin, teacher, student, guardian (stored in both `users` table and role-specific tables)
- **User Identification**: req.user.id and req.user.role available in all protected endpoints
