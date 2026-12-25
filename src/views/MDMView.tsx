import React, { useState, useEffect } from 'react';
import { ViewType, MDMItem } from '../types';
import { getSchoolProfile, appendStoredRecord, WEEKLY_MENUS } from '../utils/security';
import { downloadMDMPoster } from '../utils/canvasPoster';

interface MDMViewProps {
  onNavigate: (view: ViewType) => void;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const MDMView: React.FC<MDMViewProps> = ({ onNavigate }) => {
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dayName, setDayName] = useState<string>('');
  const [cookName, setCookName] = useState<string>('');
  const [helperDetails, setHelperDetails] = useState<string>('');
  const [menuItems, setMenuItems] = useState<MDMItem[]>([]);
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
    const savedCook = localStorage.getItem('ap_last_cook') || '';
    if (savedCook) setCookName(savedCook);
  }, [onNavigate]);

  useEffect(() => {
    const d = new Date(date);
    const dayIndex = isNaN(d.getTime()) ? 1 : d.getDay();
    setDayName(DAY_NAMES[dayIndex]);

    const scheduled = WEEKLY_MENUS[dayIndex] || WEEKLY_MENUS[1];
    setMenuItems(
      scheduled.map((name, i) => ({
        id: `menu-${i}`,
        name,
        served: true,
        isSponsor: false,
      }))
    );
    setIsSealGenerated(false);
  }, [date]);

  const toggleServed = (id: string) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, served: !item.served } : item))
    );
  };

  const updateItemName = (id: string, name: string) => {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, name } : item))
    );
  };

  const addSponsorItem = () => {
    const sponsorCount = menuItems.filter((m) => m.isSponsor).length;
    if (sponsorCount >= 2) {
      alert('Maximum 2 special or sponsored items can be added.');
      return;
    }

    setMenuItems((prev) => [
      ...prev,
      {
        id: `sponsor-${Date.now()}`,
        name: `Sponsor Item #${sponsorCount + 1}`,
        served: true,
        isSponsor: true,
      },
    ]);
  };

  const removeSponsorItem = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveData = () => {
    if (cookName) localStorage.setItem('ap_last_cook', cookName);

    const servedList = menuItems
      .filter((m) => m.served)
      .map((m) => m.name)
      .join(', ');

    appendStoredRecord({
      id: `mdm-${Date.now()}`,
      type: 'MDM & Cook Log',
      title: `MDM Daily Meal (${dayName})`,
      date,
      author: cookName || 'Cook',
      content: `Cook: ${cookName}, Helpers: ${helperDetails}. Served: ${servedList}. Notes: ${notes || 'None'}`,
      approvedBy: profile?.hmName || 'Head Master',
      timestamp: new Date().toLocaleString(),
    });

    alert('MDM log saved successfully!');
  };

  const handleClearForm = () => {
    if (window.confirm('Are you sure you want to clear the MDM form fields?')) {
      const today = new Date().toISOString().split('T')[0];
      setDate(today);
      setNotes('');
      setIsSealGenerated(false);
      setWhatsappMessage('');
    }
  };

  const handleGenerateSeal = () => {
    if (!cookName.trim() || !helperDetails.trim()) {
      alert('Please fill in Cook Name and Helper Details.');
      return;
    }

    const school = profile?.schoolName || 'AP School';
    const hmName = profile?.hmName || 'Head Master';
    const now = new Date();
    const timeStr = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    setSealTimestamp(timeStr);
    setIsSealGenerated(true);

    let menuText = '';
    menuItems.forEach((item) => {
      if (item.served) {
        menuText += `• ${item.name} (Served ✅)\n`;
      }
    });

    let notesSection = '';
    if (notes.trim() !== '') {
      notesSection = `📝 *Notes*: ${notes.trim()}\n\n`;
    }

    const message =
      `🍲 *AP SCHOOLS MDM PORTAL* 🍎\n` +
      `📍 *School*: ${school}\n` +
      `📅 *Date*: ${date} (${dayName})\n` +
      `👩‍🍳 *Cook*: ${cookName} | *Helpers*: ${helperDetails}\n\n` +
      `🍽️ *Menu & Distribution List*:\n${menuText}\n` +
      `${notesSection}` +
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

    const servedItems = menuItems.filter((m) => m.served).map((m) => m.name);

    downloadMDMPoster({
      schoolName: profile?.schoolName || 'AP Model School',
      district: profile?.district || '',
      mandal: profile?.mandal || '',
      village: profile?.village || '',
      hmName: profile?.hmName || 'Head Master',
      date,
      timeStr: sealTimestamp,
      dayName,
      cookName,
      helperDetails,
      servedItems,
      notes: notes.trim(),
    });
  };

  return (
    <main className="app-view">
      <div className="premium-hero-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', background: 'var(--primary-light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: '1px solid rgba(14,123,62,0.2)' }}>
            🍲
          </div>
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--primary-darker)', fontSize: '1.2rem', marginBottom: '2px' }}>
              MDM & Cook Portal
            </h2>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Jagananna Goru Muddula menu tracking & preparation log.
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ borderRadius: '18px', padding: '20px' }}>
        <form onSubmit={(e) => e.preventDefault()} className="form-vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="mdm-date">Date</label>
              <input 
                type="date" 
                id="mdm-date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="mdm-day">Day of Week</label>
              <input 
                type="text" 
                id="mdm-day" 
                value={dayName} 
                readOnly 
                style={{ background: 'var(--surface-alt)', fontWeight: 700, borderRadius: '10px' }} 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="cook-name">Cook Name</label>
              <input 
                type="text" 
                id="cook-name" 
                placeholder="Enter cook name" 
                value={cookName} 
                onChange={(e) => setCookName(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="helper-details">Helper Details</label>
              <input 
                type="text" 
                id="helper-details" 
                placeholder="Helper names" 
                value={helperDetails} 
                onChange={(e) => setHelperDetails(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--primary-darker)' }}>
                Today's Scheduled Menu Items
              </label>
              <button 
                type="button" 
                onClick={addSponsorItem} 
                className="header-btn" 
                style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)', borderColor: 'rgba(14,123,62,0.3)', fontSize: '0.7rem', padding: '5px 10px', borderRadius: '8px' }}
              >
                ➕ Add Special/Sponsor Item
              </button>
            </div>

            <div id="menu-items-container">
              {menuItems.map((item) => (
                <div key={item.id} className="menu-item-card mdm-item-row">
                  {item.isSponsor ? (
                    <label style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <input 
                        type="checkbox" 
                        className="menu-checkbox" 
                        checked={item.served} 
                        onChange={() => toggleServed(item.id)} 
                      />
                      <input 
                        type="text" 
                        className="sponsor-input-name" 
                        value={item.name} 
                        onChange={(e) => updateItemName(item.id, e.target.value)} 
                        style={{ padding: '6px 10px', fontSize: '0.82rem', fontWeight: 700, flex: 1, borderRadius: '8px' }} 
                      />
                    </label>
                  ) : (
                    <label>
                      <input 
                        type="checkbox" 
                        className="menu-checkbox" 
                        checked={item.served} 
                        onChange={() => toggleServed(item.id)} 
                      />
                      <span>{item.name}</span>
                    </label>
                  )}

                  {item.isSponsor ? (
                    <button 
                      type="button" 
                      onClick={() => removeSponsorItem(item.id)} 
                      className="header-btn" 
                      style={{ background: '#ffebee', color: '#c62828', borderColor: 'rgba(198,40,40,0.3)', padding: '4px 8px', marginLeft: '6px', borderRadius: '8px' }}
                    >
                      ❌
                    </button>
                  ) : (
                    <span style={{ fontSize: '0.72rem', color: item.served ? 'var(--primary-green)' : '#999', fontWeight: 700 }}>
                      {item.served ? 'Served ✅' : 'Skipped ⏸️'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '12px' }}>
            <label htmlFor="mdm-notes">MDM Notes / Remarks (Optional)</label>
            <textarea 
              id="mdm-notes" 
              rows={2} 
              placeholder="Enter remarks or stock updates (leave blank if none)..." 
              value={notes} 
              onChange={(e) => setNotes(e.target.value)} 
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
