import React, { useState, useEffect } from 'react';
import { ViewType } from '../types';
import { getSchoolProfile, appendStoredRecord } from '../utils/security';
import { downloadAnnouncementPoster } from '../utils/canvasPoster';

interface AnnouncementViewProps {
  onNavigate: (view: ViewType) => void;
}

export const AnnouncementView: React.FC<AnnouncementViewProps> = ({ onNavigate }) => {
  const [annType, setAnnType] = useState<'school' | 'class'>('school');
  const [targetClass, setTargetClass] = useState<string>('Class 1');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [teacher, setTeacher] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isSealGenerated, setIsSealGenerated] = useState<boolean>(false);
  const [sealTimestamp, setSealTimestamp] = useState<string>('');
  const [whatsappMessage, setWhatsappMessage] = useState<string>('');

  const profile = getSchoolProfile();

  useEffect(() => {
    if (!localStorage.getItem('ap_app_password')) {
      onNavigate('login');
      return;
    }
    const lastTeacher = localStorage.getItem('ap_last_teacher') || '';
    if (lastTeacher) setTeacher(lastTeacher);
  }, [onNavigate]);

  const handleSaveData = () => {
    if (teacher) localStorage.setItem('ap_last_teacher', teacher);

    const scopeStr = annType === 'class' ? `Target: ${targetClass}` : 'Scope: School-Wide';

    appendStoredRecord({
      id: `ann-${Date.now()}`,
      type: 'School Announcement',
      title: title || 'Official Circular',
      date,
      author: teacher || 'Teacher',
      content: `${scopeStr}. Details: ${notes}`,
      approvedBy: profile?.hmName || 'Head Master',
      timestamp: new Date().toLocaleString(),
    });

    alert('Announcement data saved successfully!');
  };

  const handleClearForm = () => {
    if (window.confirm('Are you sure you want to clear all announcement fields?')) {
      setAnnType('school');
      setTargetClass('Class 1');
      setDate(new Date().toISOString().split('T')[0]);
      setTitle('');
      setNotes('');
      setIsSealGenerated(false);
      setWhatsappMessage('');
    }
  };

  const handleGenerateSeal = () => {
    if (!title.trim() || !notes.trim() || !teacher.trim()) {
      alert('Please fill in all required fields (Teacher, Title, Notes).');
      return;
    }

    const school = profile?.schoolName || 'AP School';
    const hmName = profile?.hmName || 'Head Master';
    const now = new Date();
    const timeStr = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    setSealTimestamp(timeStr);
    setIsSealGenerated(true);

    const scopeStr = annType === 'class' ? `👨‍🎓 *Target*: ${targetClass}` : `🏫 *Scope*: School-Wide Announcement`;

    const message =
      `📢 *AP SCHOOLS OFFICIAL CIRCULAR* 🍎\n` +
      `📍 *School*: ${school}\n` +
      `${scopeStr}\n` +
      `📅 *Date*: ${date} | *By*: ${teacher}\n\n` +
      `📌 *Title*: *${title}*\n\n` +
      `📝 *Details*:\n${notes}\n\n` +
      `🔏 *HM Approved*: ${hmName} (${timeStr})\n` +
      `✨ An initiative of @VALIASS team for AP Schools`;

    setWhatsappMessage(message);
  };

  const handleCopyMessage = () => {
    if (!isSealGenerated) {
      alert('Please get the Head Master Seal first.');
      return;
    }
    navigator.clipboard
      .writeText(whatsappMessage)
      .then(() => {
        alert('Formatted message copied to clipboard!');
      })
      .catch(() => {
        alert('Failed to copy message.');
      });
  };

  const handleShareWhatsApp = () => {
    if (!isSealGenerated) {
      alert('Please get the Head Master Seal first.');
      return;
    }
    const encoded = encodeURIComponent(whatsappMessage);
    window.open(`https://wa.me/?text=${encoded}`, '_blank');
  };

  const handleDownloadPoster = () => {
    if (!isSealGenerated) {
      alert('Please get the Head Master Seal first before creating the poster.');
      return;
    }

    const scopeLabel = annType === 'class' ? `Target: ${targetClass}` : 'Scope: School-Wide';

    downloadAnnouncementPoster({
      schoolName: profile?.schoolName || 'AP Model School',
      district: profile?.district || '',
      mandal: profile?.mandal || '',
      village: profile?.village || '',
      hmName: profile?.hmName || 'Head Master',
      date,
      timeStr: sealTimestamp,
      scopeLabel,
      teacher,
      title,
      notes,
    });
  };

  return (
    <main className="app-view">
      <div className="premium-hero-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', background: 'var(--primary-light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: '1px solid rgba(14,123,62,0.2)' }}>
            📢
          </div>
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--primary-darker)', fontSize: '1.2rem', marginBottom: '2px' }}>
              School & Class Announcements
            </h2>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Publish official circulars, notices, and updates.
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ borderRadius: '18px', padding: '20px' }}>
        <form onSubmit={(e) => e.preventDefault()} className="form-vertical">
          <div className="form-group">
            <label htmlFor="announcement-type">Announcement Category</label>
            <select 
              id="announcement-type" 
              value={annType} 
              onChange={(e) => setAnnType(e.target.value as 'school' | 'class')} 
              required 
              style={{ borderRadius: '10px', fontWeight: 600 }}
            >
              <option value="school">🏫 School-Wide Announcement</option>
              <option value="class">👨‍🎓 Class-Specific Announcement</option>
            </select>
          </div>

          {annType === 'class' && (
            <div className="form-group">
              <label htmlFor="target-class">Select Target Class</label>
              <select 
                id="target-class" 
                value={targetClass} 
                onChange={(e) => setTargetClass(e.target.value)} 
                style={{ borderRadius: '10px' }}
              >
                <option value="Class 1">Class 1</option>
                <option value="Class 2">Class 2</option>
                <option value="Class 3">Class 3</option>
                <option value="Class 4">Class 4</option>
                <option value="Class 5">Class 5</option>
              </select>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="ann-date">Date</label>
              <input 
                type="date" 
                id="ann-date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="ann-teacher">Teacher / Author</label>
              <input 
                type="text" 
                id="ann-teacher" 
                placeholder="Enter your name" 
                value={teacher} 
                onChange={(e) => setTeacher(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '12px' }}>
            <label htmlFor="ann-title">Announcement Title</label>
            <input 
              type="text" 
              id="ann-title" 
              placeholder="e.g., Parent-Teacher Meeting on Saturday" 
              value={title} 
              onChange={(e) => setTitle(e.target.value)} 
              required 
              style={{ borderRadius: '10px' }} 
            />
          </div>

          <div className="form-group">
            <label htmlFor="ann-notes">Announcement Details / Notes</label>
            <textarea 
              id="ann-notes" 
              rows={4} 
              placeholder="Enter full announcement message, timings, instructions..." 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
              required 
              style={{ borderRadius: '10px' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '8px' }}>
            <button 
              type="button" 
              onClick={handleSaveData} 
              className="btn" 
              style={{ background: 'var(--surface-alt)', color: 'var(--primary-dark)', border: '1.5px solid var(--border-color)', fontSize: '0.85rem', padding: '12px', borderRadius: '12px', fontWeight: 700 }}
            >
              💾 Save Data
            </button>
            <button 
              type="button" 
              onClick={handleClearForm} 
              className="btn" 
              style={{ background: '#ffebee', color: '#c62828', border: '1.5px solid rgba(198,40,40,0.3)', fontSize: '0.85rem', padding: '12px', borderRadius: '12px', fontWeight: 700 }}
            >
              🗑️ Clear All
            </button>
          </div>

          <button 
            type="button" 
            onClick={handleGenerateSeal} 
            className="btn btn-primary btn-block" 
            style={{ marginTop: '8px', fontSize: '0.95rem', padding: '14px', borderRadius: '12px' }}
          >
            🔏 Get HM Seal & Generate Options
          </button>
        </form>

        {isSealGenerated && (
          <div className="seal-box">
            <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#1a73e8', marginBottom: '2px' }}>
              OFFICIAL HEAD MASTER VERIFICATION
            </p>
            <div className="blue-seal-stamp">
              <span style={{ fontSize: '0.52rem', fontWeight: 700, lineHeight: 1.1 }}>{profile?.schoolName || 'AP School'}</span>
              <span style={{ fontSize: '0.55rem', fontWeight: 800, margin: '3px 0', color: '#0c5123' }}>★ HM: {profile?.hmName || 'Head Master'} ★</span>
              <span style={{ fontSize: '0.45rem' }}>OFFICIAL SEAL</span>
            </div>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Approved On: {sealTimestamp}</p>
          </div>
        )}

        {isSealGenerated && (
          <div style={{ marginTop: '16px' }}>
            <label style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--primary-darker)', marginBottom: '6px', display: 'block' }}>
              WhatsApp Formatted Message Preview:
            </label>
            <div className="whatsapp-preview-box">
              {whatsappMessage}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                type="button" 
                onClick={handleCopyMessage} 
                className="btn" 
                style={{ background: '#e2f0d9', color: '#274e13', border: '1px solid #b6d7a8', fontSize: '0.95rem', padding: '12px', borderRadius: '12px', fontWeight: 700 }}
              >
                📋 Copy Formatted Message
              </button>
              <button 
                type="button" 
                onClick={handleShareWhatsApp} 
                className="btn" 
                style={{ background: '#25D366', color: 'white', fontSize: '0.95rem', padding: '14px', borderRadius: '12px', boxShadow: '0 4px 15px rgba(37,211,102,0.3)', fontWeight: 700 }}
              >
                💬 Share to WhatsApp Group
              </button>
              <button 
                type="button" 
                onClick={handleDownloadPoster} 
                className="btn btn-primary" 
                style={{ fontSize: '0.95rem', padding: '14px', borderRadius: '12px', background: 'linear-gradient(135deg, #095C2D 0%, #063D1E 100%)', fontWeight: 700 }}
              >
                🎨 Create & Download Premium Poster (PNG)
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};
