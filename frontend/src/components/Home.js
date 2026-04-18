import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
  return (
    <div className="home-container">
      <header className="home-header">
        <h1>Welcome to Qutor</h1>
        <p>School Management System</p>
      </header>

      <div className="portal-links">
        <h2>Access Your Portal</h2>
        <div className="portal-grid">
          <div className="portal-card">
            <h3>Student Portal</h3>
            <p>View your profile, results, and fee information</p>
            <Link to="/login?role=student" className="portal-link">Enter Student Portal</Link>
          </div>

          <div className="portal-card">
            <h3>Teacher Portal</h3>
            <p>Manage classes and generate exam papers</p>
            <Link to="/login?role=teacher" className="portal-link">Enter Teacher Portal</Link>
          </div>

          <div className="portal-card">
            <h3>Admin Portal</h3>
            <p>Manage students, teachers, and generate reports</p>
            <Link to="/login?role=admin" className="portal-link">Enter Admin Portal</Link>
          </div>

          <div className="portal-card">
            <h3>Guardian Portal</h3>
            <p>Monitor your ward's academic progress</p>
            <Link to="/login?role=guardian" className="portal-link">Enter Guardian Portal</Link>
          </div>
        </div>
      </div>

      <div className="auth-links">
        <Link to="/signup" className="auth-link">Sign Up</Link>
        <Link to="/login" className="auth-link">Login</Link>
      </div>

      <footer className="home-footer">
        <p>&copy; 2026 Qutor School Management System</p>
      </footer>
    </div>
  );
}

export default Home;