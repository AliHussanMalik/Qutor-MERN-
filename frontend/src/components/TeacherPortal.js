import React, { useState, useEffect } from 'react';
import axios from 'axios';

function TeacherPortal() {
  const [profile, setProfile] = useState({});
  const [classes, setClasses] = useState([]);
  const [paperData, setPaperData] = useState({ subject: '', questions: '' });

  useEffect(() => {
    fetchProfile();
    fetchClasses();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/teachers/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/teachers/classes', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setClasses(response.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const generatePaper = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/teachers/generate-paper', paperData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Paper generated successfully');
    } catch (error) {
      console.error('Error generating paper:', error);
    }
  };

  return (
    <div className="teacher-portal">
      <h1>Teacher Portal</h1>
      <div className="profile">
        <h2>Profile</h2>
        <p>Name: {profile.name}</p>
        <p>Subject: {profile.subject}</p>
        <p>Qualification: {profile.qualification}</p>
      </div>
      <div className="classes">
        <h2>Assigned Classes</h2>
        <ul>
          {classes.map(cls => (
            <li key={cls.id}>{cls.name}</li>
          ))}
        </ul>
      </div>
      <div className="paper-generation">
        <h2>Generate Paper</h2>
        <input
          type="text"
          placeholder="Subject"
          value={paperData.subject}
          onChange={(e) => setPaperData({ ...paperData, subject: e.target.value })}
        />
        <textarea
          placeholder="Questions"
          value={paperData.questions}
          onChange={(e) => setPaperData({ ...paperData, questions: e.target.value })}
        />
        <button onClick={generatePaper}>Generate Paper</button>
      </div>
    </div>
  );
}

export default TeacherPortal;