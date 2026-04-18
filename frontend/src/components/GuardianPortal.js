import React, { useState, useEffect } from 'react';
import axios from 'axios';

function GuardianPortal() {
  const [profile, setProfile] = useState({});
  const [ward, setWard] = useState({});
  const [results, setResults] = useState([]);
  const [fees, setFees] = useState([]);

  useEffect(() => {
    fetchProfile();
    fetchWard();
    fetchWardResults();
    fetchWardFees();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/guardians/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchWard = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/guardians/ward', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWard(response.data);
    } catch (error) {
      console.error('Error fetching ward:', error);
    }
  };

  const fetchWardResults = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/guardians/ward/results', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResults(response.data);
    } catch (error) {
      console.error('Error fetching ward results:', error);
    }
  };

  const fetchWardFees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/guardians/ward/fees', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFees(response.data);
    } catch (error) {
      console.error('Error fetching ward fees:', error);
    }
  };

  return (
    <div className="guardian-portal">
      <h1>Guardian Portal</h1>
      <div className="profile">
        <h2>Profile</h2>
        <p>Name: {profile.name}</p>
        <p>Relationship: {profile.relationship}</p>
      </div>
      <div className="ward-info">
        <h2>Ward Information</h2>
        <p>Name: {ward.name}</p>
        <p>Class: {ward.class}</p>
        <p>Roll Number: {ward.roll_number}</p>
      </div>
      <div className="ward-results">
        <h2>Ward's Results</h2>
        <ul>
          {results.map(result => (
            <li key={result.id}>{result.subject}: {result.marks}</li>
          ))}
        </ul>
      </div>
      <div className="ward-fees">
        <h2>Ward's Fees</h2>
        <ul>
          {fees.map(fee => (
            <li key={fee.id}>Amount: {fee.amount}, Due: {fee.due_date}, Status: {fee.status}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default GuardianPortal;