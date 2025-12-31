
import React from 'react';
import { AdType } from '../types';
import { AD_CONFIG } from '../constants';

interface AdPlaceholderProps {
  type: AdType;
}

const AdPlaceholder: React.FC<AdPlaceholderProps> = ({ type }) => {
  const getAdInfo = () => {
    switch (type) {
      case AdType.BANNER:
        return { label: 'Banner Ad', id: AD_CONFIG.bannerId, style: 'h-16 w-full' };
      case AdType.NATIVE:
        return { label: 'Native Ad', id: AD_CONFIG.nativeId, style: 'h-48 w-full' };
      case AdType.OPEN:
        return { label: 'App Open Ad', id: AD_CONFIG.appOpenId, style: 'h-12 w-48 mx-auto' };
      case AdType.REWARDED:
        return { label: 'Rewarded Interstitial', id: AD_CONFIG.rewardedId, style: 'h-12 w-56 mx-auto' };
      default:
        return { label: 'Advertisement', id: '', style: 'h-12 w-full' };
    }
  };

  const info = getAdInfo();

  return (
    <div className={`flex flex-col items-center justify-center bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden my-4 p-2 ${info.style}`}>
      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{info.label}</span>
      <span className="text-[10px] text-gray-400 mt-1 truncate max-w-full px-2">ID: {info.id}</span>
      <div className="flex items-center gap-1 mt-1">
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
        <span className="text-[9px] text-gray-500 font-medium">Ready for Mobile Integration</span>
      </div>
    </div>
  );
};

export default AdPlaceholder;
