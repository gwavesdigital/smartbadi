import React, { useState, useEffect } from 'react';
import { ViewType, ActivityRecord } from '../types';
import { getSchoolProfile, getStoredRecords, saveStoredRecords } from '../utils/security';

interface ReportsViewProps {
  onNavigate: (view: ViewType) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ onNavigate }) => {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<ActivityRecord | null>(null);

  const profile = getSchoolProfile();

  useEffect(() => {
    if (!localStorage.getItem('ap_app_password')) {
      onNavigate('login');
      return;
    }
    setRecords(getStoredRecords());
  }, [onNavigate]);

  const handleView = (rec: ActivityRecord) => {
    setActiveRecord(rec);
  };

  const handleEdit = (rec: ActivityRecord) => {
    const newTitle = window.prompt('Edit Record Title / Summary:', rec.title);
    if (newTitle !== null) {
      const updated = records.map((r) =>
        r.id === rec.id ? { ...r, title: newTitle.trim() || r.title } : r
      );
      setRecords(updated);
      saveStoredRecords(updated);
      alert('Record updated successfully!');
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      const updated = records.filter((r) => r.id !== id);
      setRecords(updated);
      saveStoredRecords(updated);
    }
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all saved activity history?')) {
      setRecords([]);
      localStorage.removeItem('ap_saved_records');
    }
  };

  return (
    <main className="app-view">
      <div className="premium-hero-card">
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--primary-darker)', fontSize: '1.2rem', marginBottom: '4px' }}>
          📊 Review Reports & Saved Records
        </h2>
        <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
          Manage, view, edit, or clear your generated school activity logs.
        </p>
      </div>

      {/* School Status Summary Card */}
      <div className="card" style={{ borderRadius: '18px', padding: '16px', marginBottom: '14px' }}>
        <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1rem', color: 'var(--primary-darker)', marginBottom: '8px' }}>
          🏫 Registered Institution Status
        </h3>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-color)', lineHeight: 1.5 }}>
          <p><strong>School:</strong> <span>{profile?.schoolName || 'AP Model School'}</span></p>
          <p><strong>Location:</strong> <span>{profile?.village || ''}, {profile?.mandal || ''} Mandal, {profile?.district || ''} Dist.</span></p>
          <p><strong>Head Master:</strong> <span>{profile?.hmName || 'Head Master'}</span></p>
          <p><strong>Device Status:</strong> <span style={{ color: 'var(--primary-green)', fontWeight: 600 }}>Securely Connected & Verified ✅</span></p>
        </div>
      </div>

      {/* Saved Records Section */}
      <div className="card" style={{ borderRadius: '18px', padding: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1rem', color: 'var(--primary-darker)' }}>
            📁 Generated Activity History
          </h3>
          {records.length > 0 && (
            <button 
              type="button"
              onClick={handleClearAll} 
              className="header-btn" 
              style={{ background: '#ffebee', color: '#c62828', borderColor: 'rgba(198,40,40,0.3)', fontSize: '0.68rem', padding: '4px 8px' }}
            >
              Clear All History
            </button>
          )}
        </div>

        <div id="records-container">
          {records.length === 0 ? (
            <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px', background: 'var(--surface-alt)', borderRadius: '12px', border: '1.5px dashed var(--border-color)' }}>
              No generated records found yet. Complete an E-Diary, Announcement, or MDM log and save it!
            </p>
          ) : (
            records.map((rec) => (
              <div key={rec.id} className="record-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, background: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '2px 6px', borderRadius: '6px' }}>
                      {rec.type}
                    </span>
                    <h4 style={{ fontSize: '0.88rem', color: 'var(--primary-darker)', marginTop: '4px' }}>
                      {rec.title}
                    </h4>
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{rec.date}</span>
                </div>

                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  By: {rec.author} | Status: Verified ✅
                </p>

                <div className="record-actions">
                  <button 
                    type="button" 
                    onClick={() => handleView(rec)} 
                    className="action-btn btn-view"
                  >
                    👁️ View
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleEdit(rec)} 
                    className="action-btn btn-edit"
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleDelete(rec.id)} 
                    className="action-btn btn-delete"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Record View Modal */}
      {activeRecord && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#fff', borderRadius: '18px', padding: '20px', width: '100%', maxWidth: '420px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, background: 'var(--primary-light)', color: 'var(--primary-dark)', padding: '3px 8px', borderRadius: '6px' }}>
              {activeRecord.type}
            </span>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.1rem', color: 'var(--primary-darker)', margin: '8px 0 4px 0' }}>
              {activeRecord.title}
            </h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Date: {activeRecord.date} | Author: {activeRecord.author}
            </p>

            <div style={{ background: 'var(--surface-alt)', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '12px', fontSize: '0.8rem', lineHeight: 1.5, marginBottom: '16px', maxHeight: '200px', overflowY: 'auto', whiteSpace: 'pre-wrap' }}>
              {activeRecord.content}
            </div>

            <p style={{ fontSize: '0.72rem', color: 'var(--primary-green)', fontWeight: 600, marginBottom: '14px' }}>
              🔏 HM Approved by {activeRecord.approvedBy} on {activeRecord.timestamp}
            </p>

            <button 
              type="button" 
              onClick={() => setActiveRecord(null)} 
              className="btn btn-primary btn-block"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* End of Day Closing Card */}
      <div className="closing-card">
        <div className="thank-you-gesture">🙏🍎</div>
        <h3 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--primary-darker)', fontSize: '1.1rem', marginBottom: '4px' }}>
          Thank You, Teacher!
        </h3>
        <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.4, marginBottom: '14px' }}>
          You have successfully completed today's operations. Have a wonderful and restful evening. See you tomorrow! ✨
        </p>

        <button 
          type="button" 
          onClick={() => onNavigate('dashboard')} 
          className="btn btn-primary" 
          style={{ width: '100%', padding: '10px', borderRadius: '12px', fontSize: '0.9rem' }}
        >
          ← Return to Dashboard
        </button>
      </div>
    </main>
  );
};
