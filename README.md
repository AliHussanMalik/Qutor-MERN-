# Qutor - School Management System

A comprehensive MERN stack application for school management with portals for students, teachers, admins, and guardians.

## Features

- **Student Portal**: View profile, results, and fee information
- **Teacher Portal**: Manage classes and generate exam papers
- **Admin Portal**: Manage students/teachers, generate fee vouchers and result cards
- **Guardian Portal**: Monitor ward's academic and financial information

## Tech Stack

- **Backend**: Node.js, Express.js, MySQL
- **Frontend**: React.js
- **Database**: MySQL

## Setup Instructions

### Prerequisites

- Node.js (v14 or higher)
- MySQL
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Set up the database:
   - Create a MySQL database named `qutor_db`
   - Run the schema.sql file in the database directory

4. Configure environment variables:
   - Copy `.env` and update the database credentials

5. Start the server:
   ```
   npm run dev
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

## Usage

1. Access the application at `http://localhost:3000`
2. Register users through the admin panel or directly in the database
3. Login with appropriate credentials based on role

## API Endpoints

- `POST /api/auth/login` - User login
- `GET /api/students/profile` - Get student profile
- `GET /api/teachers/classes` - Get teacher's classes
- `POST /api/admin/generate-fee-voucher` - Generate fee voucher
- And more...

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the ISC License.