import React, { useState, useEffect } from 'react';
import { Smartphone, Download, Share, X } from 'lucide-react';
import { isStandalonePWA } from '../utils/platformUtils';

export const MobileInstallBanner = ({ platform }) => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('gym_pwa_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed || isStandalonePWA()) return null;
  if (platform !== 'ios' && platform !== 'android' && !deferredPrompt) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('gym_pwa_banner_dismissed', '1');
    } catch {
      // ignore
    }
  };

  const handleInstallAndroid = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice.catch(() => {});
    setDeferredPrompt(null);
    handleDismiss();
  };

  return (
    <div className={`mobile-install-banner ${platform === 'ios' ? 'ios-banner' : 'android-banner'}`}>
      <div className="mobile-install-content">
        <div className="mobile-install-icon">
          <Smartphone size={18} />
        </div>
        <div className="mobile-install-text">
          {platform === 'ios' ? (
            <>
              <b>Giao diện iOS:</b> Nhấn <Share size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> <b>Chia sẻ</b> → <b>Thêm vào MH chính</b> để dùng như App iPhone.
            </>
          ) : deferredPrompt ? (
            <>
              <b>Ứng dụng Android:</b> Cài Gym Master ra màn hình chính để mở toàn màn hình.
            </>
          ) : (
            <>
              <b>Giao diện Android:</b> Mở menu trình duyệt <b>⋮</b> → <b>Cài đặt ứng dụng / Thêm vào MH chính</b>.
            </>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {deferredPrompt && (
          <button type="button" className="btn btn-primary btn-sm" onClick={handleInstallAndroid}>
            <Download size={14} />
            <span>Cài đặt</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleDismiss}
          className="mobile-install-close"
          aria-label="Đóng thông báo"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default MobileInstallBanner;
