-- Qutor Database Schema

CREATE DATABASE IF NOT EXISTS qutor_db;
USE qutor_db;

-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'teacher', 'student', 'guardian') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  roll_number VARCHAR(50),
  class VARCHAR(50),
  section VARCHAR(10),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Teachers table
CREATE TABLE teachers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  subject VARCHAR(100),
  qualification VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Guardians table
CREATE TABLE guardians (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  student_id INT,
  relationship VARCHAR(50),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Classes table
CREATE TABLE classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  teacher_id INT,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id)
);

-- Results table
CREATE TABLE results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  subject VARCHAR(100),
  marks INT,
  grade VARCHAR(5),
  exam_date DATE,
  FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Fees table
CREATE TABLE fees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT,
  amount DECIMAL(10,2),
  due_date DATE,
  status ENUM('paid', 'pending', 'overdue') DEFAULT 'pending',
  FOREIGN KEY (student_id) REFERENCES students(id)
);

-- Papers table
CREATE TABLE papers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  teacher_id INT,
  subject VARCHAR(100),
  questions TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id)
);