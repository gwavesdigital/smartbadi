import React, { useState, useEffect } from 'react';
import { ViewType } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeView } from './views/HomeView';
import { SetupView } from './views/SetupView';
import { LoginView } from './views/LoginView';
import { ResetView } from './views/ResetView';
import { DashboardView } from './views/DashboardView';
import { EDiaryView } from './views/EDiaryView';
import { AnnouncementView } from './views/AnnouncementView';
import { MDMView } from './views/MDMView';
import { ReportsView } from './views/ReportsView';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [viewHistory, setViewHistory] = useState<ViewType[]>(['home']);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isAppInstalled, setIsAppInstalled] = useState<boolean>(false);

  useEffect(() => {
    // Check if already installed
    if (localStorage.getItem('ap_is_installed') === 'true') {
      setIsAppInstalled(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const navigateTo = (view: ViewType) => {
    setViewHistory((prev) => [...prev, view]);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (viewHistory.length > 1) {
      const nextHistory = [...viewHistory];
      nextHistory.pop(); // remove current
      const prevView = nextHistory[nextHistory.length - 1] || 'home';
      setViewHistory(nextHistory);
      setCurrentView(prevView);
    } else {
      setViewHistory(['home']);
      setCurrentView('home');
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out of your session?')) {
      setIsLoggedIn(false);
      navigateTo('login');
    }
  };

  const handleInstallApp = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult) => {
        if (choiceResult.outcome === 'accepted') {
          localStorage.setItem('ap_is_installed', 'true');
          setIsAppInstalled(true);
        }
        setDeferredPrompt(null);
      });
    } else {
      alert('To install this app, tap your browser menu (3 dots) and select "Add to Home Screen" or "Install App".');
    }
  };

  return (
    <>
      {/* Background Atmosphere FX */}
      <div className="background" aria-hidden="true">
        <div className="bg-glow bg-glow-green" />
        <div className="bg-glow bg-glow-gold" />
        <div className="bg-grid" />
      </div>

      <div className="app">
        <Header 
          currentView={currentView}
          onNavigate={navigateTo}
          onGoBack={handleGoBack}
          onLogout={handleLogout}
          canInstall={!isAppInstalled}
          onInstall={handleInstallApp}
          isLoggedIn={isLoggedIn}
        />

        {currentView === 'home' && (
          <HomeView onNavigate={navigateTo} />
        )}

        {currentView === 'setup' && (
          <SetupView onNavigate={navigateTo} />
        )}

        {currentView === 'login' && (
          <LoginView 
            onNavigate={navigateTo} 
            onLoginSuccess={() => setIsLoggedIn(true)} 
          />
        )}

        {currentView === 'reset' && (
          <ResetView onNavigate={navigateTo} />
        )}

        {currentView === 'dashboard' && (
          <DashboardView onNavigate={navigateTo} />
        )}

        {currentView === 'ediary' && (
          <EDiaryView onNavigate={navigateTo} />
        )}

        {currentView === 'announcement' && (
          <AnnouncementView onNavigate={navigateTo} />
        )}

        {currentView === 'mdm' && (
          <MDMView onNavigate={navigateTo} />
        )}

        {currentView === 'reports' && (
          <ReportsView onNavigate={navigateTo} />
        )}

        <Footer />
      </div>
    </>
  );
};
