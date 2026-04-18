import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentPortal() {
  const [profile, setProfile] = useState({});
  const [results, setResults] = useState([]);
  const [fees, setFees] = useState([]);

  useEffect(() => {
    fetchProfile();
    fetchResults();
    fetchFees();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/students/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchResults = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/students/results', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/students/fees', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFees(response.data);
    } catch (error) {
      console.error('Error fetching fees:', error);
    }
  };

  return (
    <div className="student-portal">
      <h1>Student Portal</h1>
      <div className="profile">
        <h2>Profile</h2>
        <p>Name: {profile.name}</p>
        <p>Roll Number: {profile.roll_number}</p>
        <p>Class: {profile.class}</p>
      </div>
      <div className="results">
        <h2>Results</h2>
        <ul>
          {results.map(result => (
            <li key={result.id}>{result.subject}: {result.marks}</li>
          ))}
        </ul>
      </div>
      <div className="fees">
        <h2>Fees</h2>
        <ul>
          {fees.map(fee => (
            <li key={fee.id}>Amount: {fee.amount}, Due: {fee.due_date}, Status: {fee.status}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default StudentPortal;