import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  User,
  Lock,
  Mail,
  Phone,
  ArrowRight,
  ArrowLeft,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  UserPlus,
  LogIn
} from 'lucide-react';
import authService from '../services/authService';

export const Login = ({
  onLoginSuccess,
  initialMode = 'login',
  onModeChange,
  onBack,
  embedded = false
}) => {
  const [isRegisterMode, setIsRegisterMode] = useState(initialMode === 'register');
  const [showPassword, setShowPassword] = useState(false);

  // Form Đăng nhập
  const [taiKhoan, setTaiKhoan] = useState('');
  const [matKhau, setMatKhau] = useState('');

  // Form Đăng ký (Hội viên)
  const [regForm, setRegForm] = useState({
    hoTen: '',
    soDienThoai: '',
    email: '',
    matKhau: '',
    xacNhanMatKhau: '',
    gioiTinh: 'Nam',
    diaChi: ''
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsRegisterMode(initialMode === 'register');
    setError('');
    setSuccess('');
  }, [initialMode]);

  const switchMode = (registerMode) => {
    setIsRegisterMode(registerMode);
    setError('');
    setSuccess('');
    if (onModeChange) {
      onModeChange(registerMode ? 'register' : 'login');
    }
  };

  // Xử lý Đăng nhập
  const handleLoginSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await authService.login(taiKhoan, matKhau);
      if (res.success) {
        onLoginSuccess(res.data.user);
      }
    } catch (err) {
      setError(err.message || 'Tên đăng nhập / Email hoặc mật khẩu không chính xác');
    } finally {
      setLoading(false);
    }
  };

  // Xử lý Đăng ký
  const handleRegisterSubmit = async (e) => {
    e?.preventDefault();
    setError('');
    setSuccess('');

    if (regForm.matKhau !== regForm.xacNhanMatKhau) {
      setError('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại!');
      return;
    }

    if (regForm.matKhau.length < 6) {
      setError('Mật khẩu phải có độ dài từ 6 ký tự trở lên!');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.register(regForm);
      if (res.success) {
        setSuccess(res.message || 'Đăng ký thành công!');
        setTimeout(() => {
          onLoginSuccess(res.data.user);
        }, 1200);
      }
    } catch (err) {
      setError(err.message || 'Đăng ký không thành công. Vui lòng kiểm tra lại thông tin!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={embedded ? 'login-embedded-shell' : 'login-page-shell'}
      style={!embedded ? {
        minHeight: '100dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0f172a',
        background: 'radial-gradient(circle at 50% 10%, #1e293b 0%, #0f172a 100%)',
        padding: 'max(16px, env(safe-area-inset-top)) 16px max(20px, env(safe-area-inset-bottom))'
      } : undefined}
    >
      <div
        className={`login-card-box ${embedded ? 'login-card-embedded' : ''} ${isRegisterMode ? 'is-register' : ''}`}
        style={!embedded ? {
          width: '100%',
          maxWidth: isRegisterMode ? '510px' : '440px',
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: 'clamp(22px, 4.5vw, 32px)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.45)'
        } : undefined}
      >
        {!embedded && onBack && (
          <button
            type="button"
            onClick={onBack}
            className="login-back-btn"
            style={{ marginBottom: '14px' }}
          >
            <ArrowLeft size={16} />
            <span>Quay lại trang giới thiệu</span>
          </button>
        )}

        {/* Tiêu đề Form gọn đẹp, không trùng lặp logo với góc trái */}
        <div className="auth-card-header">
          {!embedded && (
            <div className="auth-standalone-logo">
              <Dumbbell size={28} />
            </div>
          )}
          <h1 className="auth-card-title">
            {isRegisterMode ? 'Tạo Tài Khoản Hội Viên' : 'Chào Mừng Trở Lại!'}
          </h1>
          <p className="auth-card-subtitle">
            {isRegisterMode
              ? 'Điền thông tin bên dưới để bắt đầu hành trình tập luyện'
              : 'Đăng nhập để quản lý thẻ tập, lịch PT và điểm danh'}
          </p>
        </div>

        {/* Chuyển đổi Đăng nhập / Đăng ký */}
        <div className="auth-tab-switcher">
          <button
            type="button"
            onClick={() => switchMode(false)}
            className={`auth-tab-btn ${!isRegisterMode ? 'active' : ''}`}
          >
            <LogIn size={16} />
            <span>Đăng nhập</span>
          </button>

          <button
            type="button"
            onClick={() => switchMode(true)}
            className={`auth-tab-btn ${isRegisterMode ? 'active' : ''}`}
          >
            <UserPlus size={16} />
            <span>Đăng ký Hội viên</span>
          </button>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '18px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success" style={{ marginBottom: '18px' }}>
            <CheckCircle size={18} />
            <span>{success}</span>
          </div>
        )}

        {/* FORM ĐĂNG NHẬP */}
        {!isRegisterMode ? (
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label className="form-label">Tài khoản (Tên đăng nhập hoặc Email)</label>
              <div className="auth-input-wrap">
                <User size={18} className="auth-input-icon" />
                <input
                  type="text"
                  className="form-control auth-input"
                  placeholder="Ví dụ: na01 hoặc an@gmail.com"
                  value={taiKhoan}
                  onChange={(e) => setTaiKhoan(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '22px' }}>
              <label className="form-label">Mật khẩu</label>
              <div className="auth-input-wrap">
                <Lock size={18} className="auth-input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control auth-input auth-input-has-eye"
                  placeholder="Nhập mật khẩu của bạn..."
                  value={matKhau}
                  onChange={(e) => setMatKhau(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? 'Đang xác thực...' : (
                <>
                  <span>ĐĂNG NHẬP HỆ THỐNG</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        ) : (
          /* FORM ĐĂNG KÝ HỘI VIÊN */
          <form onSubmit={handleRegisterSubmit} className="auth-register-form">
            <div className="form-group">
              <label className="form-label">Họ và tên *</label>
              <div className="auth-input-wrap">
                <User size={17} className="auth-input-icon" />
                <input
                  type="text"
                  className="form-control auth-input"
                  placeholder="Ví dụ: Nguyễn Văn Anh"
                  value={regForm.hoTen}
                  onChange={(e) => setRegForm({ ...regForm, hoTen: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Email *</label>
                <div className="auth-input-wrap">
                  <Mail size={17} className="auth-input-icon" />
                  <input
                    type="email"
                    className="form-control auth-input"
                    placeholder="email@gmail.com"
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Số điện thoại *</label>
                <div className="auth-input-wrap">
                  <Phone size={17} className="auth-input-icon" />
                  <input
                    type="tel"
                    className="form-control auth-input"
                    placeholder="0901234567"
                    value={regForm.soDienThoai}
                    onChange={(e) => setRegForm({ ...regForm, soDienThoai: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="auth-form-row">
              <div className="form-group">
                <label className="form-label">Mật khẩu *</label>
                <div className="auth-input-wrap">
                  <Lock size={17} className="auth-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control auth-input auth-input-has-eye"
                    placeholder="Tối thiểu 6 ký tự"
                    value={regForm.matKhau}
                    onChange={(e) => setRegForm({ ...regForm, matKhau: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    tabIndex={-1}
                    aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Xác minh mật khẩu *</label>
                <div className="auth-input-wrap">
                  <Lock size={17} className="auth-input-icon" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-control auth-input"
                    placeholder="Nhập lại mật khẩu"
                    value={regForm.xacNhanMatKhau}
                    onChange={(e) => setRegForm({ ...regForm, xacNhanMatKhau: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="auth-hint-box">
              💡 Hệ thống tự cấp mã đăng nhập theo tên (vd: <b>na01</b>). Bạn có thể đăng nhập bằng <b>Mã tài khoản</b> hoặc <b>Email</b>.
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? 'Đang tạo tài khoản...' : (
                <>
                  <span>XÁC NHẬN ĐĂNG KÝ</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
