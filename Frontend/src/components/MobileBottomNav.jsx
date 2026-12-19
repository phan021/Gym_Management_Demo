import React from 'react';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  FileCheck,
  Menu,
  User,
  Package,
  CalendarCheck
} from 'lucide-react';

export const MobileBottomNav = ({ user, activeTab, onSelectTab, onOpenMenu, platform }) => {
  const isAdmin = user?.vaiTro === 'ADMIN' || user?.vaiTro === 'NHANVIEN';

  const navItems = isAdmin
    ? [
        { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
        { id: 'checkin', label: 'Check-in', icon: UserCheck },
        { id: 'hoivien', label: 'Hội viên', icon: Users },
        { id: 'dangky', label: 'Đăng ký', icon: FileCheck }
      ]
    : [
        { id: 'member-profile', label: 'Hồ sơ', icon: User },
        { id: 'member-packages', label: 'Gói tập', icon: Package },
        { id: 'member-my-packages', label: 'Gói đã mua', icon: FileCheck },
        { id: 'member-pt', label: 'Lịch PT', icon: CalendarCheck }
      ];

  const isPrimaryTab = navItems.some((item) => item.id === activeTab);

  return (
    <nav
      className={`mobile-bottom-nav ${platform === 'ios' ? 'ios-nav' : 'android-nav'}`}
      aria-label="Điều hướng di động"
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            <span className="mobile-nav-icon-pill">
              <Icon size={20} strokeWidth={isActive ? 2.4 : 2} />
            </span>
            <span className="mobile-nav-label">{item.label}</span>
          </button>
        );
      })}

      <button
        type="button"
        className={`mobile-nav-btn ${!isPrimaryTab ? 'active' : ''}`}
        onClick={onOpenMenu}
      >
        <span className="mobile-nav-icon-pill">
          <Menu size={20} strokeWidth={!isPrimaryTab ? 2.4 : 2} />
        </span>
        <span className="mobile-nav-label">Menu</span>
      </button>
    </nav>
  );
};

export default MobileBottomNav;
