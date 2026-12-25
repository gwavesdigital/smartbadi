import React from 'react';
import { ViewType } from '../types';
import { MarqueeRibbon } from '../components/MarqueeRibbon';

interface HomeViewProps {
  onNavigate: (view: ViewType) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const handleLaunch = () => {
    const savedPass = localStorage.getItem('ap_app_password');
    const savedSchool = localStorage.getItem('ap_school_name');

    if (savedPass && savedSchool) {
      onNavigate('login');
    } else {
      onNavigate('setup');
    }
  };

  return (
    <main className="app-view home-view">
      {/* Premium Circular Center Emblem Logo */}
      <div className="hero-emblem">
        <img src="/assets/icon-192.png" alt="AP Schools Logo" />
      </div>

      <span className="hero-subtitle">Government of Andhra Pradesh</span>

      <h2 className="hero-title">DIGITAL MANA BADI</h2>

      <p className="hero-desc">
        A Pilot Digital Initiative MPMP School No.1, Dagguluru Under the Leadership of Headmaster Sri V. Srinivasa Raju.
      </p>

      {/* Moving Notification Ribbon (Marquee) on Home Page */}
      <MarqueeRibbon />

      <button 
        type="button" 
        onClick={handleLaunch} 
        className="btn btn-primary btn-xl hero-btn-action"
      >
        Get Started →
      </button>

      {/* Model School Showcase Photo Card */}
      <div className="school-showcase-card">
        <img 
          src="/assets/model-school.jpg" 
          alt="AP Model School" 
          className="school-showcase-img" 
        />
        <div className="school-showcase-overlay">
          <span>🌟 Mana Badi · Nadu-Nedu</span>
        </div>
      </div>
    </main>
  );
};
