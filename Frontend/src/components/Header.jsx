import React from 'react';
import { LogOut, Shield, Menu, Calendar, ChevronDown } from 'lucide-react';

export const Header = ({ user, onLogout, activeTabName, onToggleSidebar, onOpenProfile, platform }) => {
  const isAdmin = user?.vaiTro === 'ADMIN' || user?.vaiTro === 'NHANVIEN';
  const roleLabel =
    user?.vaiTro === 'ADMIN'
      ? 'Quản trị viên'
      : user?.vaiTro === 'NHANVIEN'
        ? 'Nhân viên'
        : 'Hội viên';

  const displayName = user?.hoTen || user?.tenDangNhap || 'Người dùng';
  const initial = displayName.trim().charAt(0).toUpperCase();

  const todayFormatted = new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  }).format(new Date());

  return (
    <header className={`top-header ${platform === 'ios' ? 'ios-header' : ''}`}>
      <div className="header-left">
        <button
          type="button"
          className="mobile-menu-trigger"
          onClick={onToggleSidebar}
          aria-label="Mở menu điều hướng"
        >
          <Menu size={21} />
        </button>

        <div className="header-title-group">
          <div className="header-breadcrumb">
            {isAdmin ? 'Phân hệ Quản trị' : 'Cổng thông tin Hội viên'}
          </div>
          <h2 className="page-title">{activeTabName || 'Quản Lý Phòng Gym'}</h2>
        </div>
      </div>

      <div className="header-right">
        <div className="header-date-chip">
          <Calendar size={14} />
          <span>{todayFormatted}</span>
        </div>

        <button
          type="button"
          className="user-profile-pill"
          onClick={onOpenProfile}
          title="Nhấn để xem hồ sơ & đổi mật khẩu"
        >
          <div className={`user-avatar-box ${isAdmin ? 'avatar-admin' : 'avatar-member'}`}>
            {user?.vaiTro === 'ADMIN' ? <Shield size={16} /> : <span>{initial}</span>}
            <span className="user-online-dot" />
          </div>

          <div className="user-badge-info">
            <div className="user-display-name">{displayName}</div>
            <div className={`user-role-line ${isAdmin ? 'is-admin' : 'is-member'}`}>
              <span className="user-role-dot" />
              <span>{roleLabel}</span>
            </div>
          </div>

          <ChevronDown size={15} className="user-pill-chevron" />
        </button>

        <div className="header-divider" aria-hidden="true" />

        <button
          type="button"
          className="header-logout-btn"
          onClick={onLogout}
          title="Đăng xuất khỏi hệ thống"
        >
          <LogOut size={16} />
          <span className="header-logout-text">Đăng xuất</span>
        </button>
      </div>
    </header>
  );
};

export default Header;
