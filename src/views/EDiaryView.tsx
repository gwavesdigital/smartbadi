import React, { useState, useEffect } from 'react';
import { ViewType, SubjectItem } from '../types';
import { getSchoolProfile, appendStoredRecord } from '../utils/security';
import { downloadEDiaryPoster } from '../utils/canvasPoster';

interface EDiaryViewProps {
  onNavigate: (view: ViewType) => void;
}

export const EDiaryView: React.FC<EDiaryViewProps> = ({ onNavigate }) => {
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [teacherName, setTeacherName] = useState<string>('');
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [subjects, setSubjects] = useState<SubjectItem[]>([]);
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
    if (lastTeacher) setTeacherName(lastTeacher);
  }, [onNavigate]);

  const handleClassChange = (classNum: string) => {
    setSelectedClass(classNum);
    const defaultSubs = (classNum === '1' || classNum === '2')
      ? ['Telugu', 'English', 'Maths']
      : ['Telugu', 'English', 'Maths', 'EVS'];

    setSubjects(
      defaultSubs.map((name, idx) => ({
        id: `default-${idx}`,
        name,
        topic: '',
        isCustom: false,
      }))
    );
    setIsSealGenerated(false);
  };

  const handleTopicChange = (id: string, topic: string) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, topic } : s)));
  };

  const handleCustomSubjectNameChange = (id: string, name: string) => {
    setSubjects((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  };

  const addCustomSubject = () => {
    const newId = `custom-${Date.now()}`;
    setSubjects((prev) => [
      ...prev,
      { id: newId, name: '', topic: '', isCustom: true },
    ]);
  };

  const removeSubject = (id: string) => {
    setSubjects((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSaveData = () => {
    if (teacherName) localStorage.setItem('ap_last_teacher', teacherName);

    const topicsSummary = subjects
      .map((s) => `${s.name}: ${s.topic || '(No update)'}`)
      .join('; ');

    appendStoredRecord({
      id: `ediary-${Date.now()}`,
      type: 'Classroom E-Diary',
      title: `Class ${selectedClass || '-'} Daily Log`,
      date,
      author: teacherName || 'Teacher',
      content: `Subjects: ${topicsSummary}. Notes: ${notes || 'None'}`,
      approvedBy: profile?.hmName || 'Head Master',
      timestamp: new Date().toLocaleString(),
    });

    alert('E-Diary form data saved successfully!');
  };

  const handleClearForm = () => {
    if (window.confirm('Are you sure you want to clear all data and reset the E-Diary fields?')) {
      setDate(new Date().toISOString().split('T')[0]);
      setSelectedClass('');
      setSubjects([]);
      setNotes('');
      setIsSealGenerated(false);
      setWhatsappMessage('');
    }
  };

  const handleGenerateSeal = () => {
    if (!selectedClass) {
      alert('Please select a class first.');
      return;
    }
    if (!teacherName) {
      alert('Please enter the Teacher Name.');
      return;
    }

    const school = profile?.schoolName || 'AP School';
    const hmName = profile?.hmName || 'Head Master';
    const now = new Date();
    const timeStr = `${now.toLocaleDateString()} ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    setSealTimestamp(timeStr);
    setIsSealGenerated(true);

    let subjectsText = '';
    subjects.forEach((s) => {
      subjectsText += `• *${s.name}*: ${s.topic || '(No update)'}\n`;
    });

    let notesSection = '';
    if (notes.trim() !== '') {
      notesSection = `📝 *Notes*: ${notes.trim()}\n\n`;
    }

    const message =
      `🏫 *AP SCHOOLS E-DIARY* 🍎\n` +
      `📍 *School*: ${school}\n` +
      `📅 *Date*: ${date} | *Class*: Class ${selectedClass}\n` +
      `👨‍🏫 *Teacher*: ${teacherName}\n\n` +
      `📚 *Topics Covered*:\n${subjectsText}\n` +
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

    downloadEDiaryPoster({
      schoolName: profile?.schoolName || 'AP Model School',
      district: profile?.district || '',
      mandal: profile?.mandal || '',
      village: profile?.village || '',
      hmName: profile?.hmName || 'Head Master',
      date,
      timeStr: sealTimestamp,
      classNum: selectedClass,
      teacher: teacherName,
      subjects: subjects.map((s) => ({ name: s.name, topic: s.topic })),
      notes: notes.trim(),
    });
  };

  return (
    <main className="app-view">
      <div className="premium-hero-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '44px', height: '44px', background: 'var(--primary-light)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: '1px solid rgba(14,123,62,0.2)' }}>
            📖
          </div>
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", color: 'var(--primary-darker)', fontSize: '1.2rem', marginBottom: '2px' }}>
              Classroom E-Diary
            </h2>
            <p style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Record daily lesson plans, subjects, and classroom updates.
            </p>
          </div>
        </div>
      </div>

      <div className="card" style={{ borderRadius: '18px', padding: '20px' }}>
        <form onSubmit={(e) => e.preventDefault()} className="form-vertical">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="diary-date">Date</label>
              <input 
                type="date" 
                id="diary-date" 
                value={date} 
                onChange={(e) => setDate(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="teacher-name">Teacher Name</label>
              <input 
                type="text" 
                id="teacher-name" 
                placeholder="Enter your name" 
                value={teacherName} 
                onChange={(e) => setTeacherName(e.target.value)} 
                required 
                style={{ borderRadius: '10px' }} 
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '12px' }}>
            <label htmlFor="class-select">Select Class</label>
            <select 
              id="class-select" 
              value={selectedClass} 
              onChange={(e) => handleClassChange(e.target.value)} 
              required 
              style={{ borderRadius: '10px', fontWeight: 600 }}
            >
              <option value="" disabled>-- Choose Class --</option>
              <option value="1">Class 1</option>
              <option value="2">Class 2</option>
              <option value="3">Class 3</option>
              <option value="4">Class 4</option>
              <option value="5">Class 5</option>
            </select>
          </div>

          <div style={{ marginTop: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--primary-darker)' }}>
                Subjects & Topics Covered
              </label>
              <button 
                type="button" 
                onClick={addCustomSubject} 
                className="header-btn" 
                style={{ background: 'var(--primary-light)', color: 'var(--primary-dark)', borderColor: 'rgba(14,123,62,0.3)', fontSize: '0.7rem', padding: '5px 10px', borderRadius: '8px' }}
              >
                ➕ Add Subject
              </button>
            </div>

            <div id="subjects-container">
              {subjects.length === 0 ? (
                <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'center', padding: '18px', background: 'var(--surface-alt)', borderRadius: '12px', border: '1.5px dashed var(--border-color)' }}>
                  Please select a class above to load subjects automatically.
                </p>
              ) : (
                subjects.map((sub) => (
                  <div key={sub.id} className="subject-row">
                    {sub.isCustom ? (
                      <input 
                        type="text" 
                        placeholder="Subject Name" 
                        value={sub.name} 
                        onChange={(e) => handleCustomSubjectNameChange(sub.id, e.target.value)} 
                        required 
                        style={{ fontWeight: 700, fontSize: '0.85rem', borderRadius: '8px', padding: '8px 10px' }} 
                      />
                    ) : (
                      <input 
                        type="text" 
                        value={sub.name} 
                        readOnly 
                        style={{ background: 'var(--surface)', fontWeight: 700, fontSize: '0.85rem', border: 'none', color: 'var(--primary-dark)' }} 
                      />
                    )}

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input 
                        type="text" 
                        placeholder="Enter topic/lesson covered..." 
                        value={sub.topic} 
                        onChange={(e) => handleTopicChange(sub.id, e.target.value)} 
                        required 
                        style={{ flex: 1, borderRadius: '8px', padding: '8px 10px' }} 
                      />
                      {sub.isCustom && (
                        <button 
                          type="button" 
                          onClick={() => removeSubject(sub.id)} 
                          className="header-btn" 
                          style={{ background: '#ffebee', color: '#c62828', borderColor: 'rgba(198,40,40,0.3)', padding: '0 10px', borderRadius: '8px' }}
                        >
                          ❌
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="form-group" style={{ marginTop: '10px' }}>
            <label htmlFor="diary-notes">General Class Notes / Remarks (Optional)</label>
            <textarea 
              id="diary-notes" 
              rows={3} 
              placeholder="Enter special remarks or activities (leave blank if none)..." 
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
