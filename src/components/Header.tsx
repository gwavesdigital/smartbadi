import React from 'react';
import { ViewType } from '../types';

interface HeaderProps {
  currentView: ViewType;
  onNavigate: (view: ViewType) => void;
  onGoBack: () => void;
  onLogout: () => void;
  canInstall?: boolean;
  onInstall?: () => void;
  isLoggedIn: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  onGoBack,
  onLogout,
  canInstall,
  onInstall,
  isLoggedIn,
}) => {
  const isHome = currentView === 'home';
  const isLogin = currentView === 'login';

  return (
    <header className="app-header">
      <div 
        className="header-brand" 
        onClick={() => onNavigate('home')} 
        style={{ cursor: 'pointer' }}
        role="button"
        tabIndex={0}
      >
        <img src="/assets/icon-192.png" alt="AP Schools Logo" className="header-logo" />
        <div>
          <h1>AP Schools</h1>
          <p>Government of AP</p>
        </div>
      </div>

      <div className="header-actions">
        {!isHome && !isLogin && (
          <button 
            type="button" 
            onClick={onGoBack} 
            className="header-btn" 
            title="Go Back"
          >
            ⬅️ Back
          </button>
        )}

        {!isHome && (
          <button 
            type="button" 
            onClick={() => onNavigate('home')} 
            className="header-btn" 
            title="Home"
          >
            🏠 Home
          </button>
        )}

        {isLoggedIn && !isHome && !isLogin && (
          <button 
            type="button" 
            onClick={onLogout} 
            className="header-btn" 
            title="Logout"
          >
            🚪 Logout
          </button>
        )}

        {isHome && canInstall && onInstall && (
          <button 
            type="button" 
            onClick={onInstall} 
            className="header-btn" 
            title="Install App"
          >
            ⬇️ App
          </button>
        )}
      </div>
    </header>
  );
};
