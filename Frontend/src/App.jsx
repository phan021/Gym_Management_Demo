import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  CalendarCheck,
  Award,
  Activity,
  ArrowLeft
} from 'lucide-react';
import authService from './services/authService';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import UserProfileModal from './components/UserProfileModal';
import MobileBottomNav from './components/MobileBottomNav';
import MobileInstallBanner from './components/MobileInstallBanner';
import { detectMobilePlatform } from './utils/platformUtils';

// Public & Admin Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import HoiVien from './pages/HoiVien';
import GoiTap from './pages/GoiTap';
import PT from './pages/PT';
import DangKyGoi from './pages/DangKyGoi';
import ThanhToan from './pages/ThanhToan';
import CheckIn from './pages/CheckIn';
import LichPT from './pages/LichPT';
import BaoCao from './pages/BaoCao';

// Member Portal
import MemberPortal from './pages/MemberPortal';

export const App = () => {
  const [user, setUser] = useState(authService.getCurrentUser());
  const [authView, setAuthView] = useState(null); // null (trang giới thiệu) | 'login' | 'register'
  const [activeTab, setActiveTab] = useState('');
  const [isUserProfileModalOpen, setIsUserProfileModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [platform] = useState(() => detectMobilePlatform());

  const isAdmin = user?.vaiTro === 'ADMIN' || user?.vaiTro === 'NHANVIEN';

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('gym-unauthorized', handleUnauthorized);
    return () => window.removeEventListener('gym-unauthorized', handleUnauthorized);
  }, []);

  useEffect(() => {
    if (user) {
      if (isAdmin) {
        setActiveTab((prev) => (prev && !prev.startsWith('member-') ? prev : 'dashboard'));
      } else {
        setActiveTab((prev) => (prev && prev.startsWith('member-') ? prev : 'member-profile'));
      }
    }
  }, [user, isAdmin]);

  const handleLoginSuccess = (userData) => {
    setAuthView(null);
    setUser(userData);
  };

  const handleLogout = () => {
    authService.logout();
    setAuthView(null);
    setUser(null);
  };

  const handleProfileUpdated = () => {
    authService.getMe().then(res => {
      if (res.success && res.data) {
        const updated = {
          ...user,
          hoTen: res.data.HoTen || user.hoTen,
          email: res.data.Email ?? '',
          soDienThoai: res.data.SoDienThoai || user.soDienThoai
        };
        localStorage.setItem('gym_user', JSON.stringify(updated));
        setUser(updated);
      }
    }).catch(console.error);
  };

  useEffect(() => {
    if (!authView) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') setAuthView(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [authView]);

  if (!user) {
    const isAuthOpen = Boolean(authView);

    return (
      <div className={`intro-stage ${isAuthOpen ? 'is-auth-open' : ''}`}>
        {/* Lớp 1: Trang Giới Thiệu Toàn Màn Hình ban đầu */}
        <div className="intro-full-layer" aria-hidden={isAuthOpen}>
          <LandingPage
            onOpenLogin={() => setAuthView('login')}
            onOpenRegister={() => setAuthView('register')}
          />
        </div>

        {/* Lớp 2: Giao diện Chia Đôi Hài Hòa trên cùng nền tối sang trọng */}
        <div className="intro-split-layer" aria-hidden={!isAuthOpen}>
          {/* Thanh điều hướng trên cùng của màn hình Đăng nhập / Đăng ký */}
          <header className="split-topbar">
            <div
              className="split-brand-header"
              onClick={() => setAuthView(null)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') setAuthView(null); }}
              title="Quay về trang giới thiệu"
            >
              <div className="landing-brand-logo">
                <Dumbbell size={20} />
              </div>
              <div>
                <div className="landing-brand-name">GYM MASTER</div>
                <div className="landing-brand-sub">Fitness &amp; Personal Training</div>
              </div>
            </div>

            <button
              type="button"
              className="split-back-pill"
              onClick={() => setAuthView(null)}
            >
              <ArrowLeft size={16} />
              <span>Quay lại trang giới thiệu</span>
            </button>
          </header>

          {/* Khung chính căn giữa cân đối 2 cột: Trái (Giới thiệu tinh gọn) - Phải (Form) */}
          <div className="split-stage-body">
            <div className="split-stage-grid">
              {/* Cột Trái: Điểm nhấn thương hiệu cân xứng với chiều cao Form */}
              <div className="split-left-showcase">
                <div className="split-badge">
                  HỆ THỐNG PHÒNG GYM &amp; PT CHUYÊN NGHIỆP
                </div>

                <h2 className="split-heading">
                  <span className="split-heading-line1">Bứt Phá Giới Hạn Thể Lực</span>
                  <span className="split-heading-line2">
                    Cùng <span className="split-heading-highlight">Gym Master</span>
                  </span>
                </h2>

                <p className="split-desc">
                  Đăng ký thẻ tập trực tuyến, chủ động đặt lịch tập 1-1 cùng Huấn luyện viên (PT)
                  và theo dõi hành trình rèn luyện của bạn mỗi ngày.
                </p>

                <div className="split-feature-list">
                  <div className="split-feature-row">
                    <div className="split-feature-badge" style={{ background: 'rgba(59, 130, 246, 0.16)', color: '#60a5fa' }}>
                      <Award size={19} />
                    </div>
                    <div>
                      <div className="split-feature-name">Gói tập đa dạng &amp; linh hoạt</div>
                      <div className="split-feature-sub">Từ gói Sinh viên ưu đãi đến đặc quyền VIP 1–12 tháng</div>
                    </div>
                  </div>

                  <div className="split-feature-row">
                    <div className="split-feature-badge" style={{ background: 'rgba(16, 185, 129, 0.16)', color: '#34d399' }}>
                      <CalendarCheck size={19} />
                    </div>
                    <div>
                      <div className="split-feature-name">Đặt lịch PT 1-1 thông minh</div>
                      <div className="split-feature-sub">Chọn HLV theo chuyên môn, tự động chống trùng khung giờ</div>
                    </div>
                  </div>

                  <div className="split-feature-row">
                    <div className="split-feature-badge" style={{ background: 'rgba(168, 85, 247, 0.16)', color: '#c084fc' }}>
                      <Activity size={19} />
                    </div>
                    <div>
                      <div className="split-feature-name">Điểm danh &amp; theo dõi tiến độ</div>
                      <div className="split-feature-sub">Thống kê buổi tập hàng tuần và lịch sử hóa đơn minh bạch</div>
                    </div>
                  </div>
                </div>

                <div className="split-stats-strip">
                  <div className="split-strip-item">
                    <span className="split-strip-val">500+</span>
                    <span className="split-strip-lbl">Hội viên</span>
                  </div>
                  <div className="split-strip-divider" />
                  <div className="split-strip-item">
                    <span className="split-strip-val">8+</span>
                    <span className="split-strip-lbl">Gói tập &amp; VIP</span>
                  </div>
                  <div className="split-strip-divider" />
                  <div className="split-strip-item">
                    <span className="split-strip-val">100%</span>
                    <span className="split-strip-lbl">PT chứng chỉ</span>
                  </div>
                  <div className="split-strip-divider" />
                  <div className="split-strip-item">
                    <span className="split-strip-val">06h - 22h</span>
                    <span className="split-strip-lbl">Mở cửa mỗi ngày</span>
                  </div>
                </div>
              </div>

              {/* Cột Phải: Thẻ Form Đăng Nhập / Đăng Ký thanh lịch */}
              <aside className="split-right-auth">
                <Login
                  embedded
                  initialMode={authView || 'login'}
                  onModeChange={(mode) => setAuthView(mode)}
                  onLoginSuccess={handleLoginSuccess}
                />
              </aside>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tabTitles = {
    'dashboard': 'Bảng Điều Khiển & Thống Kê',
    'hoivien': 'Quản Lý Hội Viên',
    'goitap': 'Quản Lý Gói Tập',
    'pt': 'Quản Lý Huấn Luyện Viên (PT)',
    'dangky': 'Đăng Ký Gói Tập',
    'thanhtoan': 'Thanh Toán Hóa Đơn',
    'checkin': 'Quản Lý Check-In & Điểm Danh',
    'lichpt': 'Quản Lý Lịch Tập PT',
    'baocao': 'Báo Cáo Doanh Thu',
    'member-profile': 'Thông Tin Cá Nhân Hội Viên',
    'member-packages': 'Danh Sách Gói Tập',
    'member-my-packages': 'Gói Tập Đã Đăng Ký',
    'member-payments': 'Lịch Sử Giao Dịch Thanh Toán',
    'member-checkins': 'Lịch Sử Điểm Danh Check-in',
    'member-pt': 'Lịch Tập Với Huấn Luyện Viên (PT)'
  };

  const renderContent = () => {
    if (isAdmin) {
      switch (activeTab) {
        case 'dashboard':
          return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
        case 'hoivien':
          return <HoiVien />;
        case 'goitap':
          return <GoiTap />;
        case 'pt':
          return <PT />;
        case 'dangky':
          return <DangKyGoi />;
        case 'thanhtoan':
          return <ThanhToan />;
        case 'checkin':
          return <CheckIn />;
        case 'lichpt':
          return <LichPT />;
        case 'baocao':
          return <BaoCao />;
        default:
          return <Dashboard onNavigate={(tab) => setActiveTab(tab)} />;
      }
    } else {
      // Hội viên
      return (
        <MemberPortal 
          activeTab={activeTab} 
          onSelectTab={(tab) => setActiveTab(tab)} 
        />
      );
    }
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setIsMobileSidebarOpen(false);
  };

  return (
    <div className={`app-container platform-${platform}`}>
      <Sidebar 
        user={user} 
        activeTab={activeTab} 
        onSelectTab={handleSelectTab}
        onOpenUserProfileModal={() => {
          setIsMobileSidebarOpen(false);
          setIsUserProfileModalOpen(true);
        }}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="main-content">
        <Header 
          user={user} 
          onLogout={handleLogout} 
          activeTabName={tabTitles[activeTab]}
          onToggleSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
          onOpenProfile={() => setIsUserProfileModalOpen(true)}
          platform={platform}
        />

        <main className="content-body">
          <MobileInstallBanner platform={platform} />
          {renderContent()}
        </main>

        <MobileBottomNav
          user={user}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onOpenMenu={() => setIsMobileSidebarOpen(true)}
          platform={platform}
        />
      </div>

      {/* Modal Cập Nhật Thông Tin & Đổi Mật Khẩu & Đăng Xuất */}
      <UserProfileModal
        isOpen={isUserProfileModalOpen}
        onClose={() => setIsUserProfileModalOpen(false)}
        user={user}
        onLogout={handleLogout}
        onProfileUpdated={handleProfileUpdated}
      />
    </div>
  );
};

export default App;
