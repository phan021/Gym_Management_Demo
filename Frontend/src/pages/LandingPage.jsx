import React from 'react';
import {
  Dumbbell,
  LogIn,
  UserPlus,
  CalendarCheck,
  Award,
  Activity,
  ShieldCheck,
  Clock,
  Users
} from 'lucide-react';

export const LandingPage = ({ onOpenLogin, onOpenRegister }) => {
  const features = [
    {
      icon: Award,
      color: '#3b82f6',
      bg: 'rgba(59, 130, 246, 0.14)',
      title: 'Gói Tập Đa Dạng & Linh Hoạt',
      desc: 'Từ gói Sinh viên tiết kiệm, gói 1–12 tháng đến đặc quyền khu tập VIP cao cấp, phù hợp với mọi mục tiêu hình thể.'
    },
    {
      icon: CalendarCheck,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.14)',
      title: 'Huấn Luyện Viên Cá Nhân (PT 1-1)',
      desc: 'Đội ngũ PT giàu kinh nghiệm chuyên sâu Tăng cơ, Giảm cân, Yoga, Cardio, Bodybuilding. Đặt lịch tập trực tuyến không lo trùng giờ.'
    },
    {
      icon: Activity,
      color: '#a855f7',
      bg: 'rgba(168, 85, 247, 0.14)',
      title: 'Theo Dõi Tập Luyện Thông Minh',
      desc: 'Hệ thống điểm danh Check-in / Check-out thời gian thực, thống kê số buổi & số phút tập trong tuần cùng lịch sử hóa đơn minh bạch.'
    }
  ];

  const highlights = [
    { icon: Users, value: '500+', label: 'Hội viên tin tưởng' },
    { icon: Dumbbell, value: '8+', label: 'Gói tập tiêu chuẩn & VIP' },
    { icon: ShieldCheck, value: '100%', label: 'PT chứng chỉ chuyên môn' },
    { icon: Clock, value: '06:00 - 22:00', label: 'Mở cửa tất cả các ngày' }
  ];

  return (
    <div className="landing-shell">
      {/* Thanh Header Giới Thiệu */}
      <header className="landing-navbar">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <div className="landing-brand-logo">
              <Dumbbell size={22} />
            </div>
            <div>
              <div className="landing-brand-name">GYM MASTER</div>
              <div className="landing-brand-sub">Fitness &amp; Personal Training</div>
            </div>
          </div>

          <div className="landing-nav-actions">
            <button
              type="button"
              className="landing-btn landing-btn-outline landing-nav-btn"
              onClick={onOpenLogin}
              title="Đăng Nhập"
              aria-label="Đăng Nhập"
            >
              <LogIn size={17} />
              <span className="landing-nav-btn-text">Đăng Nhập</span>
            </button>
            <button
              type="button"
              className="landing-btn landing-btn-solid landing-nav-btn"
              onClick={onOpenRegister}
              title="Đăng Ký"
              aria-label="Đăng Ký"
            >
              <UserPlus size={17} />
              <span className="landing-nav-btn-text">Đăng Ký</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="landing-main">
        <section className="landing-hero">
          <div className="landing-badge">
            HỆ THỐNG PHÒNG GYM &amp; HUẤN LUYỆN VIÊN CHUYÊN NGHIỆP
          </div>

          <h1 className="landing-hero-title">
            <span className="landing-hero-line1">Bứt Phá Giới Hạn Thể Lực Cùng</span>
            <span className="landing-gradient-text">Gym Master</span>
          </h1>

          <p className="landing-hero-desc">
            Không gian tập luyện hiện đại cùng nền tảng quản lý hội viên trực tuyến:
            đăng ký thẻ tập nhanh chóng, chủ động đặt lịch tập 1-1 với Huấn luyện viên (PT)
            và theo dõi tiến độ rèn luyện mỗi ngày trên cả máy tính lẫn điện thoại.
          </p>

          {/* Chỉ 2 nút hành động chính: Đăng nhập & Đăng ký */}
          <div className="landing-hero-cta">
            <button
              type="button"
              className="landing-btn landing-btn-solid landing-btn-lg"
              onClick={onOpenLogin}
            >
              <LogIn size={19} />
              <span>Đăng Nhập Hệ Thống</span>
            </button>

            <button
              type="button"
              className="landing-btn landing-btn-ghost landing-btn-lg"
              onClick={onOpenRegister}
            >
              <UserPlus size={19} />
              <span>Đăng Ký Hội Viên Mới</span>
            </button>
          </div>
        </section>

        {/* Thống kê nhanh */}
        <section className="landing-stats-bar">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="landing-stat-item">
                <div className="landing-stat-icon">
                  <Icon size={18} />
                </div>
                <div>
                  <div className="landing-stat-value">{item.value}</div>
                  <div className="landing-stat-label">{item.label}</div>
                </div>
              </div>
            );
          })}
        </section>

        {/* Giới thiệu tính năng & dịch vụ */}
        <section className="landing-features">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="landing-feature-card">
                <div
                  className="landing-feature-icon"
                  style={{ backgroundColor: f.bg, color: f.color }}
                >
                  <Icon size={24} />
                </div>
                <h3 className="landing-feature-title">{f.title}</h3>
                <p className="landing-feature-desc">{f.desc}</p>
              </div>
            );
          })}
        </section>
      </main>

      <footer className="landing-footer">
        © {new Date().getFullYear()} Gym Master — Hệ Thống Quản Lý Phòng Gym &amp; Huấn Luyện Viên Cá Nhân.
      </footer>
    </div>
  );
};

export default LandingPage;
