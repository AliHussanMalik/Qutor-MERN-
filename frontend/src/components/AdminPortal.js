import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminPortal() {
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [feeData, setFeeData] = useState({ studentId: '', amount: '', dueDate: '' });
  const [resultData, setResultData] = useState({ studentId: '', subject: '', marks: '' });

  useEffect(() => {
    fetchStudents();
    fetchTeachers();
  }, []);

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/students', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/teachers', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTeachers(response.data);
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const generateFeeVoucher = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/admin/generate-fee-voucher', feeData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Fee voucher generated');
    } catch (error) {
      console.error('Error generating fee voucher:', error);
    }
  };

  const generateResult = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/admin/generate-result', resultData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Result generated');
    } catch (error) {
      console.error('Error generating result:', error);
    }
  };

  return (
    <div className="admin-portal">
      <h1>Admin Portal</h1>
      <div className="students">
        <h2>Students</h2>
        <ul>
          {students.map(student => (
            <li key={student.id}>{student.name} - {student.class}</li>
          ))}
        </ul>
      </div>
      <div className="teachers">
        <h2>Teachers</h2>
        <ul>
          {teachers.map(teacher => (
            <li key={teacher.id}>{teacher.name} - {teacher.subject}</li>
          ))}
        </ul>
      </div>
      <div className="fee-generation">
        <h2>Generate Fee Voucher</h2>
        <select value={feeData.studentId} onChange={(e) => setFeeData({ ...feeData, studentId: e.target.value })}>
          <option value="">Select Student</option>
          {students.map(student => (
            <option key={student.id} value={student.id}>{student.name}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Amount"
          value={feeData.amount}
          onChange={(e) => setFeeData({ ...feeData, amount: e.target.value })}
        />
        <input
          type="date"
          value={feeData.dueDate}
          onChange={(e) => setFeeData({ ...feeData, dueDate: e.target.value })}
        />
        <button onClick={generateFeeVoucher}>Generate Fee Voucher</button>
      </div>
      <div className="result-generation">
        <h2>Generate Result Card</h2>
        <select value={resultData.studentId} onChange={(e) => setResultData({ ...resultData, studentId: e.target.value })}>
          <option value="">Select Student</option>
          {students.map(student => (
            <option key={student.id} value={student.id}>{student.name}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Subject"
          value={resultData.subject}
          onChange={(e) => setResultData({ ...resultData, subject: e.target.value })}
        />
        <input
          type="number"
          placeholder="Marks"
          value={resultData.marks}
          onChange={(e) => setResultData({ ...resultData, marks: e.target.value })}
        />
        <button onClick={generateResult}>Generate Result</button>
      </div>
    </div>
  );
}

export default AdminPortal;