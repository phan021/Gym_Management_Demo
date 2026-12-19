import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  StyleSheet,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import theme, { isIOS } from '../theme/platformTheme';
import gymApi, {
  getApiBaseUrl,
  saveCustomApiBaseUrl
} from '../services/api';
import { SegmentedTabs } from '../components/MobileUI';

export const AuthScreen = ({ onAuthSuccess }) => {
  // null = Màn hình Giới Thiệu, 'login' = Đăng nhập, 'register' = Đăng ký
  const [authView, setAuthView] = useState(null);
  const [taiKhoan, setTaiKhoan] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loading, setLoading] = useState(false);

  const [showServerConfig, setShowServerConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState('');

  const [regForm, setRegForm] = useState({
    hoTen: '',
    email: '',
    soDienThoai: '',
    matKhau: '',
    xacNhanMatKhau: '',
    gioiTinh: 'Nam'
  });

  useEffect(() => {
    getApiBaseUrl().then(setApiUrl).catch(() => {});
  }, []);

  const handleSaveServerUrl = async () => {
    const updated = await saveCustomApiBaseUrl(apiUrl);
    setApiUrl(updated);
    Alert.alert('Đã lưu cấu hình API', `Máy chủ hiện tại:\n${updated}`);
    setShowServerConfig(false);
  };

  const handleLogin = async () => {
    if (!taiKhoan.trim() || !matKhau) {
      Alert.alert('Thông báo', 'Vui lòng nhập tài khoản và mật khẩu.');
      return;
    }
    setLoading(true);
    try {
      const res = await gymApi.login(taiKhoan.trim(), matKhau);
      if (res.success && res.data) {
        onAuthSuccess(res.data.user);
      }
    } catch (err) {
      Alert.alert('Đăng nhập không thành công', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (
      !regForm.hoTen.trim() ||
      !regForm.email.trim() ||
      !regForm.soDienThoai.trim() ||
      !regForm.matKhau
    ) {
      Alert.alert('Thiếu thông tin', 'Vui lòng điền đầy đủ họ tên, email, SĐT và mật khẩu.');
      return;
    }
    if (regForm.matKhau !== regForm.xacNhanMatKhau) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp.');
      return;
    }
    if (regForm.matKhau.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải từ 6 ký tự trở lên.');
      return;
    }
    setLoading(true);
    try {
      const res = await gymApi.register(regForm);
      if (res.success && res.data) {
        Alert.alert('Đăng ký thành công', res.message || 'Chào mừng bạn đến với Gym Master!');
        onAuthSuccess(res.data.user);
      }
    } catch (err) {
      Alert.alert('Đăng ký thất bại', err.message);
    } finally {
      setLoading(false);
    }
  };

  // ==================== 1. MÀN HÌNH GIỚI THIỆU (INTRO / LANDING) ====================
  if (!authView) {
    const introFeatures = [
      {
        icon: 'ribbon-outline',
        color: '#60A5FA',
        bg: 'rgba(59, 130, 246, 0.16)',
        title: 'Gói tập đa dạng & linh hoạt',
        desc: 'Đầy đủ gói Sinh viên, gói 1–12 tháng và đặc quyền VIP cao cấp.'
      },
      {
        icon: 'calendar-outline',
        color: '#34D399',
        bg: 'rgba(16, 185, 129, 0.16)',
        title: 'Đặt lịch Huấn luyện viên 1-1',
        desc: 'Chủ động chọn PT theo chuyên môn, tự động chống trùng lịch.'
      },
      {
        icon: 'pulse-outline',
        color: '#C084FC',
        bg: 'rgba(168, 85, 247, 0.16)',
        title: 'Theo dõi tập luyện thông minh',
        desc: 'Thống kê điểm danh Check-in hàng tuần và quản lý hóa đơn minh bạch.'
      }
    ];

    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.introContainer}>
          <View style={styles.introTop}>
            <View style={styles.brandIconLarge}>
              <Ionicons name="barbell" size={38} color="#FFFFFF" />
            </View>

            <View style={styles.introBadge}>
              <Text style={styles.introBadgeText}>
                FITNESS &amp; PERSONAL TRAINING
              </Text>
            </View>

            <Text style={styles.introHeroTitle}>
              Bứt Phá Giới Hạn Thể Lực Cùng{'\n'}
              <Text style={{ color: '#60A5FA' }}>Gym Master</Text>
            </Text>

            <Text style={styles.introHeroDesc}>
              Hệ thống quản lý phòng tập &amp; cổng hội viên trực tuyến: đăng ký thẻ tập,
              đặt lịch PT 1-1 và theo dõi tiến độ luyện tập mỗi ngày.
            </Text>
          </View>

          <View style={styles.introFeatureList}>
            {introFeatures.map((item) => (
              <View key={item.title} style={styles.introFeatureCard}>
                <View
                  style={[
                    styles.introFeatureIcon,
                    { backgroundColor: item.bg }
                  ]}
                >
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.introFeatureTitle}>{item.title}</Text>
                  <Text style={styles.introFeatureDesc}>{item.desc}</Text>
                </View>
              </View>
            ))}
          </View>

          {/* Chỉ 2 nút hành động: Đăng nhập & Đăng ký */}
          <View style={styles.introActions}>
            <Pressable
              style={({ pressed }) => [
                styles.introPrimaryBtn,
                pressed && { opacity: 0.88 }
              ]}
              onPress={() => setAuthView('login')}
            >
              <Ionicons name="log-in-outline" size={20} color="#FFFFFF" />
              <Text style={styles.introPrimaryBtnText}>Đăng Nhập</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.introSecondaryBtn,
                pressed && { opacity: 0.85 }
              ]}
              onPress={() => setAuthView('register')}
            >
              <Ionicons name="person-add-outline" size={19} color="#E2E8F0" />
              <Text style={styles.introSecondaryBtnText}>Đăng Ký Hội Viên</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ==================== 2. MÀN HÌNH ĐĂNG NHẬP / ĐĂNG KÝ ====================
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={isIOS ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Thanh quay lại Trang giới thiệu */}
          <View style={styles.topNavRow}>
            <Pressable
              style={styles.backBtn}
              onPress={() => setAuthView(null)}
            >
              <Ionicons name="arrow-back" size={18} color="#CBD5E1" />
              <Text style={styles.backBtnText}>Trang giới thiệu</Text>
            </Pressable>

            <Pressable
              style={styles.gearBtn}
              onPress={() => setShowServerConfig((prev) => !prev)}
            >
              <Ionicons name="settings-outline" size={17} color="#94A3B8" />
            </Pressable>
          </View>

          {showServerConfig && (
            <View style={styles.serverBox}>
              <Text style={styles.serverHint}>
                Địa chỉ máy chủ Backend API (dùng khi kết nối qua Wi-Fi):
              </Text>
              <TextInput
                style={styles.serverInput}
                autoCapitalize="none"
                value={apiUrl}
                onChangeText={setApiUrl}
                placeholder="http://192.168.1.10:5000/api"
                placeholderTextColor="#64748B"
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Pressable
                  style={[styles.serverSaveBtn, { backgroundColor: '#334155' }]}
                  onPress={async () => {
                    const def = await saveCustomApiBaseUrl('');
                    setApiUrl(def);
                  }}
                >
                  <Text style={styles.serverSaveText}>Mặc định</Text>
                </Pressable>
                <Pressable style={styles.serverSaveBtn} onPress={handleSaveServerUrl}>
                  <Text style={styles.serverSaveText}>Lưu API</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Logo */}
          <View style={styles.brandBox}>
            <View style={styles.brandIcon}>
              <Ionicons name="barbell" size={30} color="#FFFFFF" />
            </View>
            <Text style={styles.brandTitle}>GYM MASTER</Text>
            <Text style={styles.brandSub}>
              {authView === 'register'
                ? 'Tạo tài khoản Hội viên mới'
                : 'Đăng nhập vào hệ thống'}
            </Text>
          </View>

          {/* Card Form */}
          <View style={styles.card}>
            <SegmentedTabs
              value={authView}
              onChange={setAuthView}
              options={[
                { label: 'Đăng nhập', value: 'login' },
                { label: 'Đăng ký Hội viên', value: 'register' }
              ]}
            />

            {authView === 'login' ? (
              <View style={{ marginTop: 18 }}>
                <Text style={styles.label}>Tên đăng nhập hoặc Email</Text>
                <TextInput
                  style={styles.input}
                  autoCapitalize="none"
                  value={taiKhoan}
                  onChangeText={setTaiKhoan}
                  placeholder="Nhập tên đăng nhập hoặc email..."
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Mật khẩu</Text>
                <TextInput
                  style={styles.input}
                  secureTextEntry
                  value={matKhau}
                  onChangeText={setMatKhau}
                  placeholder="Nhập mật khẩu..."
                  placeholderTextColor="#94A3B8"
                />

                <Pressable
                  style={({ pressed }) => [
                    styles.submitBtn,
                    pressed && { opacity: 0.88 }
                  ]}
                  onPress={handleLogin}
                  disabled={loading}
                >
                  <Text style={styles.submitBtnText}>
                    {loading ? 'ĐANG XÁC THỰC...' : 'ĐĂNG NHẬP'}
                  </Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ marginTop: 18 }}>
                <Text style={styles.label}>Họ và tên *</Text>
                <TextInput
                  style={styles.input}
                  value={regForm.hoTen}
                  onChangeText={(v) => setRegForm({ ...regForm, hoTen: v })}
                  placeholder="Nguyễn Văn Anh"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={regForm.email}
                  onChangeText={(v) => setRegForm({ ...regForm, email: v })}
                  placeholder="email@gmail.com"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Số điện thoại *</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="phone-pad"
                  value={regForm.soDienThoai}
                  onChangeText={(v) => setRegForm({ ...regForm, soDienThoai: v })}
                  placeholder="0901234567"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Mật khẩu *</Text>
                <TextInput
                  style={styles.input}
                  secureTextEntry
                  value={regForm.matKhau}
                  onChangeText={(v) => setRegForm({ ...regForm, matKhau: v })}
                  placeholder="Tối thiểu 6 ký tự"
                  placeholderTextColor="#94A3B8"
                />

                <Text style={styles.label}>Xác nhận mật khẩu *</Text>
                <TextInput
                  style={styles.input}
                  secureTextEntry
                  value={regForm.xacNhanMatKhau}
                  onChangeText={(v) => setRegForm({ ...regForm, xacNhanMatKhau: v })}
                  placeholder="Nhập lại mật khẩu"
                  placeholderTextColor="#94A3B8"
                />

                <Pressable
                  style={styles.submitBtn}
                  onPress={handleRegister}
                  disabled={loading}
                >
                  <Text style={styles.submitBtnText}>
                    {loading ? 'ĐANG TẠO TÀI KHOẢN...' : 'XÁC NHẬN ĐĂNG KÝ'}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B1120'
  },
  introContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingVertical: 24,
    gap: 24
  },
  introTop: {
    alignItems: 'center',
    marginTop: 8
  },
  brandIconLarge: {
    width: 68,
    height: 68,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16
  },
  introBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(96, 165, 250, 0.35)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 14
  },
  introBadgeText: {
    color: '#93C5FD',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  introHeroTitle: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 12
  },
  introHeroDesc: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21
  },
  introFeatureList: {
    gap: 12
  },
  introFeatureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(30, 41, 59, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.16)',
    borderRadius: 16,
    padding: 14
  },
  introFeatureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  introFeatureTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2
  },
  introFeatureDesc: {
    color: '#94A3B8',
    fontSize: 12.5,
    lineHeight: 18
  },
  introActions: {
    gap: 12,
    marginBottom: 6
  },
  introPrimaryBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  introPrimaryBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800'
  },
  introSecondaryBtn: {
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.3)',
    borderRadius: theme.radius.button,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  introSecondaryBtnText: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700'
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20
  },
  topNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingRight: 10
  },
  backBtnText: {
    color: '#CBD5E1',
    fontSize: 14,
    fontWeight: '600'
  },
  gearBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(30, 41, 59, 0.7)'
  },
  brandBox: {
    alignItems: 'center',
    marginBottom: 20
  },
  brandIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  brandSub: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 4
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    ...theme.elevatedShadow
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: theme.radius.input,
    paddingHorizontal: 13,
    paddingVertical: isIOS ? 12 : 10,
    fontSize: 15,
    color: '#0F172A',
    marginBottom: 14,
    backgroundColor: '#F8FAFC'
  },
  submitBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800'
  },
  serverBox: {
    marginBottom: 16,
    backgroundColor: '#1E293B',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#334155'
  },
  serverHint: {
    color: '#94A3B8',
    fontSize: 11,
    marginBottom: 8,
    lineHeight: 16
  },
  serverInput: {
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#475569',
    marginBottom: 10
  },
  serverSaveBtn: {
    flex: 1,
    backgroundColor: theme.colors.primary,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center'
  },
  serverSaveText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  }
});

export default AuthScreen;
