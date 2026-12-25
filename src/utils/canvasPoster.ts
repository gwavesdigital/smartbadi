interface PosterBaseParams {
  schoolName: string;
  district: string;
  mandal: string;
  village: string;
  hmName: string;
  date: string;
  timeStr: string;
}

export interface EDiaryPosterParams extends PosterBaseParams {
  classNum: string;
  teacher: string;
  subjects: { name: string; topic: string }[];
  notes?: string;
}

export interface AnnouncementPosterParams extends PosterBaseParams {
  scopeLabel: string;
  teacher: string;
  title: string;
  notes: string;
}

export interface MDMPosterParams extends PosterBaseParams {
  dayName: string;
  cookName: string;
  helperDetails: string;
  servedItems: string[];
  notes?: string;
}

function drawSeal(ctx: CanvasRenderingContext2D, school: string, hmName: string, cx: number, cy: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.08);

  ctx.strokeStyle = '#1a73e8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#1a73e8';
  ctx.font = 'bold 9px "Playfair Display", serif';
  ctx.textAlign = 'center';
  ctx.fillText(school.substring(0, 22), 0, -22);

  ctx.font = 'bold 10px Inter, sans-serif';
  ctx.fillStyle = '#063D1E';
  ctx.fillText(`HM: ${hmName}`, 0, 2);

  ctx.font = 'bold 9px "Playfair Display", serif';
  ctx.fillStyle = '#1a73e8';
  ctx.fillText('OFFICIAL SEAL', 0, 24);
  ctx.restore();
}

function initCanvas(moduleTitle: string, school: string, district: string, mandal: string, village: string, subInfo: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1130;
  const ctx = canvas.getContext('2d')!;

  const bgGrad = ctx.createLinearGradient(0, 0, 800, 1130);
  bgGrad.addColorStop(0, '#FFFFFF');
  bgGrad.addColorStop(1, '#F2FAF5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 800, 1130);

  // Emerald Banner
  ctx.fillStyle = '#0E7B3E';
  ctx.fillRect(0, 0, 800, 140);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 15px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOVERNMENT OF ANDHRA PRADESH', 400, 42);

  ctx.font = 'bold 26px "Playfair Display", serif';
  ctx.fillText('AP Schools Digital Mana Badi', 400, 76);

  // Pill Badge
  ctx.save();
  ctx.fillStyle = '#F4C430';
  ctx.beginPath();
  ctx.roundRect(260, 92, 280, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#063D1E';
  ctx.font = 'bold 13px Inter, sans-serif';
  ctx.fillText(moduleTitle, 400, 110);
  ctx.restore();

  // Gold Ribbon
  ctx.fillStyle = '#F4C430';
  ctx.fillRect(0, 140, 800, 6);

  // Institution Card
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#D2DCD6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(50, 170, 700, 115, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#063D1E';
  ctx.font = 'bold 22px "Playfair Display", serif';
  ctx.textAlign = 'left';
  ctx.fillText(school, 80, 212);

  ctx.fillStyle = '#6B7A72';
  ctx.font = '14px Inter, sans-serif';
  ctx.fillText(`Location: ${village}, ${mandal} Mandal, ${district} Dist.`, 80, 242);
  ctx.fillText(subInfo, 80, 268);

  return { canvas, ctx };
}

function drawVerificationSection(ctx: CanvasRenderingContext2D, sealBoxY: number, school: string, hmName: string, timeStr: string) {
  ctx.fillStyle = '#F2FAF5';
  ctx.strokeStyle = 'rgba(14,123,62,0.2)';
  ctx.beginPath();
  ctx.roundRect(50, sealBoxY, 700, 215, 14);
  ctx.fill();
  ctx.stroke();

  drawSeal(ctx, school, hmName, 620, sealBoxY + 108);

  ctx.fillStyle = '#063D1E';
  ctx.font = 'bold 18px "Playfair Display", serif';
  ctx.textAlign = 'left';
  ctx.fillText('Head Master Verification & Official Seal', 80, sealBoxY + 40);

  ctx.fillStyle = '#14201A';
  ctx.font = '15px Inter, sans-serif';
  ctx.fillText(`Head Master Name: ${hmName}`, 80, sealBoxY + 85);
  ctx.fillText(`Approval Timestamp: ${timeStr}`, 80, sealBoxY + 120);
  ctx.fillText('Status: Digitally Verified & Approved by School Authority', 80, sealBoxY + 155);

  ctx.fillStyle = '#6B7A72';
  ctx.font = '13px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('An initiative of @VALIASS team for AP Schools', 400, 1075);
}

function triggerDownload(canvas: HTMLCanvasElement, filename: string) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function downloadEDiaryPoster(p: EDiaryPosterParams): void {
  const subInfo = `Date: ${p.date}   |   Class: Class ${p.classNum}   |   Teacher: ${p.teacher}`;
  const { canvas, ctx } = initCanvas('📖 Classroom E-Diary', p.schoolName, p.district, p.mandal, p.village, subInfo);

  const hasNotes = Boolean(p.notes && p.notes.trim() !== '');
  const contentHeight = hasNotes ? 400 : 490;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(50, 305, 700, contentHeight, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0E7B3E';
  ctx.font = 'bold 20px "Playfair Display", serif';
  ctx.fillText('📚 Daily Class Subjects & Topics Covered', 80, 345);

  let yPos = 390;
  p.subjects.forEach((sub) => {
    ctx.fillStyle = '#095C2D';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText(`• ${sub.name}:`, 80, yPos);

    ctx.fillStyle = '#14201A';
    ctx.font = '16px Inter, sans-serif';
    ctx.fillText(sub.topic || '(No update)', 220, yPos);
    yPos += 38;
  });

  let sealBoxY = 815;
  if (hasNotes && p.notes) {
    ctx.fillStyle = '#F2FAF5';
    ctx.beginPath();
    ctx.roundRect(80, 715, 640, 75, 10);
    ctx.fill();

    ctx.fillStyle = '#0E7B3E';
    ctx.font = 'bold 14px "Playfair Display", serif';
    ctx.fillText('📝 Notes / Remarks:', 100, 740);

    ctx.fillStyle = '#14201A';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText(p.notes.substring(0, 85), 100, 768);
    sealBoxY = 815;
  } else {
    sealBoxY = 730;
  }

  drawVerificationSection(ctx, sealBoxY, p.schoolName, p.hmName, p.timeStr);
  triggerDownload(canvas, `AP-Schools-EDiary-${p.date}.png`);
}

export function downloadAnnouncementPoster(p: AnnouncementPosterParams): void {
  const subInfo = `${p.scopeLabel}   |   Date: ${p.date}   |   By: ${p.teacher}`;
  const { canvas, ctx } = initCanvas('📢 School Announcements', p.schoolName, p.district, p.mandal, p.village, subInfo);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(50, 305, 700, 490, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0E7B3E';
  ctx.font = 'bold 20px "Playfair Display", serif';
  ctx.fillText('📌 Official Circular & Notice', 80, 345);

  ctx.fillStyle = '#063D1E';
  ctx.font = 'bold 20px "Playfair Display", serif';
  ctx.fillText(p.title, 80, 390);

  ctx.fillStyle = '#14201A';
  ctx.font = '16px Inter, sans-serif';

  const words = p.notes.split(' ');
  let line = '';
  let testLine = '';
  let y = 435;
  const lineHeight = 28;

  for (let n = 0; n < words.length; n++) {
    testLine += words[n] + ' ';
    if (ctx.measureText(testLine).width > 620) {
      ctx.fillText(line, 80, y);
      line = words[n] + ' ';
      testLine = words[n] + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, 80, y);

  const sealBoxY = 815;
  drawVerificationSection(ctx, sealBoxY, p.schoolName, p.hmName, p.timeStr);
  triggerDownload(canvas, `AP-Schools-Announcement-${p.date}.png`);
}

export function downloadMDMPoster(p: MDMPosterParams): void {
  const subInfo = `Date: ${p.date} (${p.dayName})   |   Cook: ${p.cookName}   |   Helpers: ${p.helperDetails}`;
  const { canvas, ctx } = initCanvas('🍲 MDM & Cook Portal', p.schoolName, p.district, p.mandal, p.village, subInfo);

  const hasNotes = Boolean(p.notes && p.notes.trim() !== '');
  const contentHeight = hasNotes ? 370 : 450;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(50, 305, 700, contentHeight, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0E7B3E';
  ctx.font = 'bold 20px "Playfair Display", serif';
  ctx.fillText('🍲 Served Menu Items Checklist', 80, 345);

  ctx.fillStyle = '#14201A';
  ctx.font = '16px Inter, sans-serif';

  let yPos = 390;
  p.servedItems.forEach((itemName) => {
    ctx.fillStyle = '#095C2D';
    ctx.font = 'bold 16px Inter, sans-serif';
    ctx.fillText(`✅  ${itemName}`, 80, yPos);
    yPos += 36;
  });

  let sealBoxY = 815;
  if (hasNotes && p.notes) {
    ctx.fillStyle = '#F2FAF5';
    ctx.beginPath();
    ctx.roundRect(80, 695, 640, 75, 10);
    ctx.fill();

    ctx.fillStyle = '#0E7B3E';
    ctx.font = 'bold 14px "Playfair Display", serif';
    ctx.fillText('📝 Notes / Remarks:', 100, 720);

    ctx.fillStyle = '#14201A';
    ctx.font = '14px Inter, sans-serif';
    ctx.fillText(p.notes.substring(0, 85), 100, 748);
    sealBoxY = 805;
  } else {
    sealBoxY = 780;
  }

  drawVerificationSection(ctx, sealBoxY, p.schoolName, p.hmName, p.timeStr);
  triggerDownload(canvas, `AP-Schools-MDM-${p.date}.png`);
}
