# AP Schools · Digital Mana Badi (React & TypeScript)

Official digital assistant for Teachers, Cooks, and Head Masters across Andhra Pradesh schools, rewritten as a modern, reactive single-page React + TypeScript application with Vite and Tailwind CSS.

## Features Preserved & Re-Engineered

- **School Registration & Setup**:
  - Full support for all 26 Andhra Pradesh districts.
  - Secret code activation verification with dynamic date-based key computation.
  - 4-digit PIN setup with secure client storage.

- **Security & Lockout Protection**:
  - Masked PIN keypad entrance.
  - 5-attempt limit with live visual indicator dots.
  - 60-second cooldown lockout timer.
  - PIN reset workflow with VALIASS verification and helpline links.

- **Dashboard Portal**:
  - Institution status header showing registered school, district, mandal, village, and HM name.
  - Animated notification ticker banner.
  - Quick access cards to all 4 school management modules.

- **Classroom E-Diary**:
  - Class-wise automatic subject population (Class 1–2 vs Class 3–5).
  - Dynamic custom subject and topic additions.
  - Official Head Master verification seal generation with timestamp.
  - Formatted WhatsApp message preview and direct 1-tap group sharing.
  - High-resolution 800x1130 canvas PNG poster generator and download.

- **School & Class Announcements**:
  - School-wide and class-targeted circular authoring.
  - HM digital seal stamp and verification.
  - WhatsApp circular sharing and printable official notice poster export.

- **Mid-Day Meal (MDM) & Cook Portal**:
  - Automated weekly Jagananna Goru Muddula menu schedule tracking according to day of week.
  - Cook and helper logging.
  - Special/sponsor item additions (up to 2).
  - Menu checklist with "Served" status.
  - HM seal approval, WhatsApp reports, and graphic poster download.

- **Review Reports & Daily Closing**:
  - Institution connection status check.
  - Searchable activity history with View, Edit, and Delete actions.
  - End-of-day teacher appreciation closing screen.

## Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
