import React, { useEffect, useState } from 'react';
import { ViewType, SchoolProfile } from '../types';
import { getSchoolProfile } from '../utils/security';
import { MarqueeRibbon } from '../components/MarqueeRibbon';

interface DashboardViewProps {
  onNavigate: (view: ViewType) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [profile, setProfile] = useState<SchoolProfile | null>(null);

  useEffect(() => {
    const prof = getSchoolProfile();
    if (!prof || !prof.password) {
      onNavigate('setup');
      return;
    }
    setProfile(prof);
  }, [onNavigate]);

  return (
    <main className="app-view">
      <div className="cinematic-dashboard-hero">
        <div 
          className="hero-emblem" 
          style={{ width: '60px', height: '60px', margin: '0 auto 8px auto', boxShadow: '0 4px 12px rgba(244, 196, 48, 0.35)' }}
        >
          <img 
            src="/assets/icon-192.png" 
            alt="Logo" 
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
          />
        </div>

        <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--primary-darker)', fontSize: '1.2rem', marginBottom: '4px' }}>
          <span>{profile?.schoolName || 'AP Model School'}</span> 🌟
        </h2>
        <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
          📍 <span>{profile?.district || 'District'} · Mandal: {profile?.mandal || 'Mandal'} · Village: {profile?.village || 'Village'}</span>
        </p>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--primary-dark)', background: 'rgba(14,123,62,0.08)', padding: '3px 10px', borderRadius: '20px', display: 'inline-block' }}>
          👨‍🏫 Head Master: <span>{profile?.hmName || '--'}</span>
        </div>
      </div>

      <MarqueeRibbon />

      <h3 className="section-heading">
        <span>🎯</span> Select Your Job / Portal
      </h3>

      <div className="portal-grid">
        <div 
          onClick={() => onNavigate('ediary')} 
          className="portal-card" 
          role="button" 
          tabIndex={0}
          style={{ cursor: 'pointer' }}
        >
          <div className="portal-icon">📖</div>
          <div className="portal-info">
            <h3>1. Classroom E-Diary</h3>
            <p>Log daily subjects, class-wise lesson updates, notes & HM seal generation.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('announcement')} 
          className="portal-card" 
          role="button" 
          tabIndex={0}
          style={{ cursor: 'pointer' }}
        >
          <div className="portal-icon">📢</div>
          <div className="portal-info">
            <h3>2. School Announcements</h3>
            <p>Publish school-wide or class-specific circulars with instant WhatsApp sharing.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('mdm')} 
          className="portal-card" 
          role="button" 
          tabIndex={0}
          style={{ cursor: 'pointer' }}
        >
          <div className="portal-icon">🍲</div>
          <div className="portal-info">
            <h3>3. MDM & Cook Portal</h3>
            <p>Jagananna Goru Muddula menu tracking, cook & helper logs, and sponsorships.</p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('reports')} 
          className="portal-card" 
          role="button" 
          tabIndex={0}
          style={{ cursor: 'pointer' }}
        >
          <div className="portal-icon">📊</div>
          <div className="portal-info">
            <h3>4. Review Reports</h3>
            <p>Review submitted summaries, daily logs, and app closure closing screen.</p>
          </div>
        </div>
      </div>
    </main>
  );
};
