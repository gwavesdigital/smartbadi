import React, { useState } from 'react';
import { ViewType } from '../types';
import { verifySchoolActivation } from '../utils/security';

interface ResetViewProps {
  onNavigate: (view: ViewType) => void;
}

export const ResetView: React.FC<ResetViewProps> = ({ onNavigate }) => {
  const [secretCode, setSecretCode] = useState('');
  const [newPass, setNewPass] = useState('');

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();

    if (!verifySchoolActivation(secretCode)) {
      alert('Invalid VALIASS Secret Code. Please contact VALIASS team for the correct code.');
      return;
    }

    if (newPass.length !== 4 || !/^\d{4}$/.test(newPass)) {
      alert('Password must be a 4-digit numeric PIN.');
      return;
    }

    localStorage.setItem('ap_app_password', newPass);
    localStorage.removeItem('ap_failed_attempts');
    localStorage.removeItem('ap_lockout_time');

    alert('Password successfully reset! Please login with your new PIN.');
    onNavigate('login');
  };

  return (
    <main className="app-view">
      <div className="card">
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.2rem', color: 'var(--primary-darker)', marginBottom: '4px' }}>
          Reset Password
        </h2>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
          Enter your VALIASS Secret Code and set a new 4-digit PIN.
        </p>

        <form onSubmit={handleReset} className="form-vertical">
          <div className="form-group">
            <label htmlFor="reset-secret">VALIASS Secret Code</label>
            <input 
              type="password" 
              id="reset-secret" 
              placeholder="Enter secret code from team" 
              value={secretCode}
              onChange={(e) => setSecretCode(e.target.value)}
              required 
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-pass">New 4-Digit PIN</label>
            <input 
              type="password" 
              id="new-pass" 
              placeholder="Enter new 4-digit numbers only" 
              maxLength={4} 
              pattern="[0-9]{4}" 
              inputMode="numeric" 
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Update Password →
          </button>
        </form>

        {/* Contact VALIASS Team Box */}
        <div style={{ marginTop: '14px', textAlign: 'center', background: 'var(--primary-light)', padding: '12px', borderRadius: '10px', border: '1px solid rgba(14,123,62,0.15)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--primary-dark)', fontWeight: 600, marginBottom: '8px' }}>
            Contact VALIASS team to get your secret code:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <a 
              href="tel:8985361991" 
              className="btn" 
              style={{ background: 'var(--surface)', color: 'var(--primary-dark)', fontSize: '0.75rem', padding: '8px', border: '1px solid var(--border-color)' }}
            >
              📞 Call VALIASS Team
            </a>
            <a 
              href="https://wa.me/918985361991?text=Help%20to%20reset%20app%20password" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn" 
              style={{ background: '#E8F8EC', color: '#20BA5A', fontSize: '0.75rem', padding: '8px', border: '1px solid rgba(32,186,90,0.3)' }}
            >
              💬 WhatsApp VALIASS (Help to reset app password)
            </a>
          </div>
        </div>
      </div>
    </main>
  );
};
