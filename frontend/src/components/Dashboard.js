import React from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="dashboard">
      <h1>Welcome to Qutor Dashboard</h1>
      <p>Hello, {user?.name}</p>
      <p>Role: {user?.role}</p>
      <button onClick={() => navigate(`/${user?.role}`)}>Go to Portal</button>
      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Dashboard;