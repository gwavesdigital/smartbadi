import React from 'react';

interface MarqueeRibbonProps {
  text?: string;
  className?: string;
}

export const MarqueeRibbon: React.FC<MarqueeRibbonProps> = ({ 
  text = '📢 ప్రభుత్వ పాఠశాలల డిజిటల్ ఈ-డైరీ కి స్వాగతం! · Welcome to AP Schools E-Diary System · An initiative of VALIASS team for AP Schools · Have a wonderful and productive teaching day! 🍎✨',
  className = ''
}) => {
  return (
    <div className={`ribbon-container ${className}`} title="Official Announcements">
      <div className="ribbon-text">
        {text}
      </div>
    </div>
  );
};
