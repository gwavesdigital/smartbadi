import React, { useState } from 'react';
import { ViewType } from '../types';
import { AP_DISTRICTS, verifySchoolActivation, saveSchoolProfile } from '../utils/security';

interface SetupViewProps {
  onNavigate: (view: ViewType) => void;
}

export const SetupView: React.FC<SetupViewProps> = ({ onNavigate }) => {
  const [district, setDistrict] = useState(localStorage.getItem('ap_district') || '');
  const [mandal, setMandal] = useState(localStorage.getItem('ap_mandal') || '');
  const [village, setVillage] = useState(localStorage.getItem('ap_village') || '');
  const [schoolName, setSchoolName] = useState(localStorage.getItem('ap_school_name') || '');
  const [hmName, setHmName] = useState(localStorage.getItem('ap_hm_name') || '');
  const [password, setPassword] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!verifySchoolActivation(secretCode)) {
      setErrorMessage('Invalid VALIASS Secret Code. Please check the code.');
      alert('Invalid VALIASS Secret Code. Please check the code.');
      return;
    }

    if (password.length !== 4 || !/^\d{4}$/.test(password)) {
      setErrorMessage('Please enter a valid 4-digit numeric PIN.');
      alert('Please enter a valid 4-digit numeric PIN.');
      return;
    }

    saveSchoolProfile({
      district,
      mandal,
      village,
      schoolName,
      hmName,
      password,
      isInstalled: true,
    });

    localStorage.removeItem('ap_failed_attempts');
    localStorage.removeItem('ap_lockout_time');

    alert('School setup completed successfully!');
    onNavigate('login');
  };

  return (
    <main className="app-view">
      <div className="card">
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', color: 'var(--primary-darker)', marginBottom: '4px' }}>
          School Registration Setup
        </h2>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
          Authorized device configuration by VALIASS team.
        </p>

        {errorMessage && (
          <div style={{ background: '#ffebee', color: '#c62828', padding: '8px 12px', borderRadius: '8px', fontSize: '0.75rem', marginBottom: '12px', fontWeight: 600 }}>
            ⚠️ {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-vertical">
          <div className="form-group">
            <label htmlFor="district">District</label>
            <select 
              id="district" 
              value={district} 
              onChange={(e) => setDistrict(e.target.value)} 
              required
            >
              <option value="" disabled>-- Select District --</option>
              {AP_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="mandal">Mandal</label>
            <input 
              type="text" 
              id="mandal" 
              placeholder="Enter mandal name" 
              value={mandal} 
              onChange={(e) => setMandal(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="village">Village / Town</label>
            <input 
              type="text" 
              id="village" 
              placeholder="Enter village name" 
              value={village} 
              onChange={(e) => setVillage(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="school-name">School Name</label>
            <input 
              type="text" 
              id="school-name" 
              placeholder="Enter school name" 
              value={schoolName} 
              onChange={(e) => setSchoolName(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="hm-name">Head Master Name</label>
            <input 
              type="text" 
              id="hm-name" 
              placeholder="Enter head master name" 
              value={hmName} 
              onChange={(e) => setHmName(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-password">Set 4-Digit App PIN</label>
            <input 
              type="password" 
              id="new-password" 
              placeholder="Enter 4-digit numbers only" 
              maxLength={4} 
              pattern="[0-9]{4}" 
              inputMode="numeric" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="secret-code">VALIASS Secret Code</label>
            <input 
              type="password" 
              id="secret-code" 
              placeholder="Enter team secret code" 
              value={secretCode} 
              onChange={(e) => setSecretCode(e.target.value)} 
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Complete Setup →
          </button>
        </form>
      </div>
    </main>
  );
};
