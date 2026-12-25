import React, { useState, useEffect } from 'react';
import { ViewType } from '../types';

interface LoginViewProps {
  onNavigate: (view: ViewType) => void;
  onLoginSuccess: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onNavigate, onLoginSuccess }) => {
  const [pin, setPin] = useState('');
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [lockoutRemaining, setLockoutRemaining] = useState<number>(0);
  const [isLocked, setIsLocked] = useState<boolean>(false);

  useEffect(() => {
    // Check initial lockout state
    const savedAttempts = parseInt(localStorage.getItem('ap_failed_attempts') || '0', 10);
    setFailedAttempts(savedAttempts);

    const lockoutExpiry = localStorage.getItem('ap_lockout_time');
    if (lockoutExpiry) {
      const remainingMs = parseInt(lockoutExpiry, 10) - Date.now();
      if (remainingMs > 0) {
        setIsLocked(true);
        setLockoutRemaining(Math.ceil(remainingMs / 1000));
      } else {
        localStorage.removeItem('ap_failed_attempts');
        localStorage.removeItem('ap_lockout_time');
        setFailedAttempts(0);
        setIsLocked(false);
      }
    }
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isLocked && lockoutRemaining > 0) {
      timer = setInterval(() => {
        setLockoutRemaining((prev) => {
          if (prev <= 1) {
            setIsLocked(false);
            localStorage.removeItem('ap_failed_attempts');
            localStorage.removeItem('ap_lockout_time');
            setFailedAttempts(0);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isLocked, lockoutRemaining]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    const savedPass = localStorage.getItem('ap_app_password');
    if (!savedPass) {
      alert('App not initialized. Please complete setup first.');
      onNavigate('setup');
      return;
    }

    if (pin === savedPass) {
      localStorage.removeItem('ap_failed_attempts');
      localStorage.removeItem('ap_lockout_time');
      setFailedAttempts(0);
      onLoginSuccess();
      onNavigate('dashboard');
    } else {
      const nextAttempts = failedAttempts + 1;
      setFailedAttempts(nextAttempts);
      localStorage.setItem('ap_failed_attempts', String(nextAttempts));
      setPin('');

      if (nextAttempts >= 5) {
        const lockUntil = Date.now() + 60000;
        localStorage.setItem('ap_lockout_time', String(lockUntil));
        setIsLocked(true);
        setLockoutRemaining(60);
      } else {
        alert(`Incorrect PIN. ${5 - nextAttempts} attempts remaining.`);
      }
    }
  };

  return (
    <main className="app-view" style={{ justifyContent: 'center' }}>
      <div className="card cinematic-login-card">
        {/* Cinematic Emblem Glow */}
        <div 
          className="hero-emblem" 
          style={{ width: '68px', height: '68px', margin: '0 auto 14px auto', boxShadow: '0 4px 15px rgba(244, 196, 48, 0.3)' }}
        >
          <img 
            src="/assets/icon-192.png" 
            alt="Emblem" 
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
          />
        </div>

        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.4rem', color: 'var(--primary-darker)', textAlign: 'center', marginBottom: '4px' }}>
          Secure Portal
        </h2>
        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '20px' }}>
          Enter your authorized 4-digit PIN.
        </p>

        {/* Attempt Indicator Dots (Red Warning) */}
        {failedAttempts > 0 && (
          <div className="attempt-dots-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '14px' }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>Failed Attempts:</span>
            <div style={{ display: 'flex', gap: '5px' }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <div 
                  key={i} 
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: i <= failedAttempts ? '#e53935' : '#D2DCD6',
                    boxShadow: i <= failedAttempts ? '0 0 6px rgba(229, 57, 53, 0.6)' : 'none',
                    transition: 'all 0.2s ease',
                  }} 
                />
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleLogin} className="form-vertical">
          <div className="form-group">
            <label htmlFor="app-password" style={{ textAlign: 'center', letterSpacing: '0.5px' }}>
              4-DIGIT APP PIN
            </label>
            <input 
              type="password" 
              id="app-password" 
              className="pin-input-field" 
              placeholder="••••" 
              maxLength={4} 
              pattern="[0-9]{4}" 
              inputMode="numeric" 
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              disabled={isLocked}
              required 
              autoComplete="current-password" 
              autoFocus
            />
          </div>

          <button 
            type="submit" 
            id="login-btn" 
            className="btn btn-primary btn-block" 
            disabled={isLocked}
            style={{ 
              padding: '14px', 
              fontSize: '0.98rem', 
              marginTop: '4px', 
              boxShadow: '0 6px 20px rgba(14, 123, 62, 0.3)',
              opacity: isLocked ? 0.5 : 1,
              cursor: isLocked ? 'not-allowed' : 'pointer'
            }}
          >
            Login →
          </button>
        </form>

        {/* Forgot Password Link */}
        <div style={{ textAlign: 'center', marginTop: '16px' }}>
          <button 
            type="button"
            onClick={() => onNavigate('reset')} 
            style={{ 
              background: 'none', 
              border: 'none', 
              fontSize: '0.78rem', 
              color: 'var(--primary-dark)', 
              fontWeight: 600, 
              cursor: 'pointer',
              textDecoration: 'none'
            }}
          >
            Forgot 4-Digit PIN?
          </button>
        </div>

        {/* Lockout Message / Timer */}
        {isLocked && (
          <div 
            style={{ 
              marginTop: '14px', 
              background: '#ffebee', 
              border: '1px solid rgba(198,40,40,0.3)', 
              borderRadius: '10px', 
              padding: '10px 14px', 
              fontSize: '0.78rem', 
              color: '#c62828', 
              textAlign: 'center',
              fontWeight: 600 
            }}
          >
            ⚠️ Too many failed attempts. App paused for <span>{lockoutRemaining}</span>s.
          </div>
        )}
      </div>
    </main>
  );
};
