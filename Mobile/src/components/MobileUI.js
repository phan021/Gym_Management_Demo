import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import theme, { isIOS } from '../theme/platformTheme';
import gymApi from '../services/api';
import { toDateInputString } from '../utils/formatUtils';

// 1. Header chuẩn iOS & Android
export const AppHeader = ({ title, subtitle, user, onOpenAccount }) => {
  const insets = useSafeAreaInsets();
  const roleLabel =
    user?.vaiTro === 'ADMIN'
      ? 'Quản trị'
      : user?.vaiTro === 'NHANVIEN'
        ? 'Nhân viên'
        : 'Hội viên';

  return (
    <View
      style={[
        styles.headerWrap,
        { paddingTop: Math.max(insets.top, isIOS ? 12 : 14) + 6 }
      ]}
    >
      <View style={styles.headerLeft}>
        <View style={styles.logoBadge}>
          <Ionicons name="barbell-outline" size={20} color="#FFFFFF" />
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title}
            </Text>
            <View style={styles.osChip}>
              <Ionicons
                name={isIOS ? 'logo-apple' : 'logo-android'}
                size={11}
                color={isIOS ? '#38BDF8' : '#4ADE80'}
              />
              <Text style={styles.osChipText}>{theme.platformLabel}</Text>
            </View>
          </View>
          <Text style={styles.headerSubtitle} numberOfLines={1}>
            {subtitle || `${user?.hoTen || user?.tenDangNhap} • ${roleLabel}`}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onOpenAccount}
        android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true }}
        style={({ pressed }) => [
          styles.avatarButton,
          isIOS && pressed && { opacity: 0.7 }
        ]}
      >
        <Text style={styles.avatarLetter}>
          {(user?.hoTen || user?.tenDangNhap || 'U').charAt(0).toUpperCase()}
        </Text>
      </Pressable>
    </View>
  );
};

// 2. Bottom Tab Bar riêng biệt cho iOS (Apple HIG) & Android (Material 3 Pill)
export const BottomTabBar = ({ tabs, activeTab, onChange }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBar,
        { paddingBottom: Math.max(insets.bottom, isIOS ? 8 : 10) }
      ]}
    >
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <Pressable
            key={tab.id}
            onPress={() => onChange(tab.id)}
            android_ripple={{ color: 'rgba(37, 99, 235, 0.12)', borderless: false }}
            style={({ pressed }) => [
              styles.tabButton,
              isIOS && pressed && { opacity: 0.65 }
            ]}
          >
            <View
              style={[
                styles.tabIconWrap,
                !isIOS && active && styles.androidActivePill
              ]}
            >
              <Ionicons
                name={active ? tab.activeIcon : tab.icon}
                size={21}
                color={active ? theme.colors.primary : '#64748B'}
              />
            </View>
            <Text
              style={[
                styles.tabLabel,
                active && { color: theme.colors.primary, fontWeight: '700' }
              ]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// 3. Segmented Control (iOS Segmented style vs Android Tonal Chips)
export const SegmentedTabs = ({ options, value, onChange }) => {
  return (
    <View style={styles.segmentContainer}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[
              styles.segmentItem,
              active && styles.segmentItemActive
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                active && styles.segmentTextActive
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

// 4. Status Badge
export const StatusBadge = ({ label, tone = 'info' }) => {
  const palette = {
    success: { bg: '#ECFDF5', text: '#065F46', border: '#A7F3D0' },
    warning: { bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' },
    danger: { bg: '#FEF2F2', text: '#991B1B', border: '#FECACA' },
    info: { bg: '#EFF6FF', text: '#1E40AF', border: '#BFDBFE' }
  }[tone] || { bg: '#EFF6FF', text: '#1E40AF', border: '#BFDBFE' };

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: palette.bg, borderColor: palette.border }
      ]}
    >
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
};

// 5. Bottom Sheet Modal chuẩn Native iOS / Android
export const BottomSheetModal = ({ visible, onClose, title, children }) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.sheetOverlay}
        behavior={isIOS ? 'padding' : 'height'}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View
          style={[
            styles.sheetContainer,
            { paddingBottom: Math.max(insets.bottom, 16) }
          ]}
        >
          <View style={styles.sheetGrabber} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.sheetCloseBtn}>
              <Ionicons name="close" size={20} color="#64748B" />
            </Pressable>
          </View>
          <ScrollView
            style={{ maxHeight: 500 }}
            contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 12 }}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

// 6. Modal Hồ sơ cá nhân, Đổi mật khẩu & Đăng xuất
export const AccountSheetModal = ({
  visible,
  onClose,
  user,
  onLogout,
  onUserUpdated
}) => {
  const [tab, setTab] = useState('info');
  const [loading, setLoading] = useState(false);
  const [infoForm, setInfoForm] = useState({
    hoTen: '',
    soDienThoai: '',
    email: '',
    ngaySinh: '',
    gioiTinh: 'Nam',
    diaChi: ''
  });
  const [passForm, setPassForm] = useState({
    matKhauCu: '',
    matKhauMoi: '',
    xacNhanMatKhau: ''
  });

  useEffect(() => {
    if (visible) {
      setTab('info');
      if (user?.vaiTro === 'HOIVIEN') {
        gymApi
          .getMyProfile()
          .then((res) => {
            if (res.success && res.data) {
              setInfoForm({
                hoTen: res.data.HoTen || '',
                soDienThoai: res.data.SoDienThoai || '',
                email: res.data.Email || '',
                ngaySinh: toDateInputString(res.data.NgaySinh),
                gioiTinh: res.data.GioiTinh || 'Nam',
                diaChi: res.data.DiaChi || ''
              });
            }
          })
          .catch(() => {});
      }
    }
  }, [visible, user]);

  const handleSaveInfo = async () => {
    if (!infoForm.hoTen.trim() || !infoForm.soDienThoai.trim()) {
      Alert.alert('Thiếu thông tin', 'Họ tên và số điện thoại là bắt buộc.');
      return;
    }
    setLoading(true);
    try {
      const res = await gymApi.updateMyProfile(infoForm);
      if (res.success) {
        Alert.alert('Thành công', 'Đã cập nhật thông tin cá nhân.');
        if (onUserUpdated) onUserUpdated();
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePassword = async () => {
    if (!passForm.matKhauCu || !passForm.matKhauMoi) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ mật khẩu.');
      return;
    }
    if (passForm.matKhauMoi !== passForm.xacNhanMatKhau) {
      Alert.alert('Lỗi', 'Xác nhận mật khẩu mới không khớp.');
      return;
    }
    if (passForm.matKhauMoi.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu mới phải từ 6 ký tự trở lên.');
      return;
    }
    setLoading(true);
    try {
      const res = await gymApi.changePassword(
        passForm.matKhauCu,
        passForm.matKhauMoi,
        passForm.xacNhanMatKhau
      );
      if (res.success) {
        Alert.alert('Thành công', 'Đổi mật khẩu thành công!');
        setPassForm({ matKhauCu: '', matKhauMoi: '', xacNhanMatKhau: '' });
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title="Tài Khoản & Cài Đặt"
    >
      <SegmentedTabs
        value={tab}
        onChange={setTab}
        options={[
          { label: 'Thông tin', value: 'info' },
          { label: 'Đổi mật khẩu', value: 'password' }
        ]}
      />

      {tab === 'info' ? (
        user?.vaiTro === 'HOIVIEN' ? (
          <View style={{ marginTop: 12 }}>
            <Text style={styles.inputLabel}>Họ và tên *</Text>
            <TextInput
              style={styles.input}
              value={infoForm.hoTen}
              onChangeText={(v) => setInfoForm({ ...infoForm, hoTen: v })}
              placeholder="Họ và tên"
            />

            <Text style={styles.inputLabel}>Số điện thoại *</Text>
            <TextInput
              style={styles.input}
              keyboardType="phone-pad"
              value={infoForm.soDienThoai}
              onChangeText={(v) => setInfoForm({ ...infoForm, soDienThoai: v })}
              placeholder="090..."
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              value={infoForm.email}
              onChangeText={(v) => setInfoForm({ ...infoForm, email: v })}
              placeholder="email@gmail.com"
            />

            <Text style={styles.inputLabel}>Ngày sinh (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.input}
              value={infoForm.ngaySinh}
              onChangeText={(v) => setInfoForm({ ...infoForm, ngaySinh: v })}
              placeholder="2003-05-12"
            />

            <Text style={styles.inputLabel}>Giới tính</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {['Nam', 'Nữ', 'Khác'].map((gt) => (
                <Pressable
                  key={gt}
                  onPress={() => setInfoForm({ ...infoForm, gioiTinh: gt })}
                  style={[
                    styles.choiceChip,
                    infoForm.gioiTinh === gt && styles.choiceChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceChipText,
                      infoForm.gioiTinh === gt && styles.choiceChipTextActive
                    ]}
                  >
                    {gt}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.inputLabel}>Địa chỉ</Text>
            <TextInput
              style={styles.input}
              value={infoForm.diaChi}
              onChangeText={(v) => setInfoForm({ ...infoForm, diaChi: v })}
              placeholder="Địa chỉ"
            />

            <Pressable
              style={styles.primaryBtn}
              onPress={handleSaveInfo}
              disabled={loading}
            >
              <Text style={styles.primaryBtnText}>
                {loading ? 'Đang lưu...' : 'Lưu thông tin cá nhân'}
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.adminInfoBox}>
            <Text style={styles.adminInfoRow}>
              Tên đăng nhập: <Text style={{ fontWeight: '700' }}>{user?.tenDangNhap}</Text>
            </Text>
            <Text style={styles.adminInfoRow}>
              Vai trò:{' '}
              <Text style={{ fontWeight: '700', color: theme.colors.primary }}>
                {user?.vaiTro === 'ADMIN' ? 'Quản trị viên (ADMIN)' : 'Nhân viên (NHANVIEN)'}
              </Text>
            </Text>
            <Text style={styles.adminInfoRow}>
              Thiết bị: <Text style={{ fontWeight: '700' }}>{theme.platformLabel} Native App</Text>
            </Text>
          </View>
        )
      ) : (
        <View style={{ marginTop: 12 }}>
          <Text style={styles.inputLabel}>Mật khẩu hiện tại *</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={passForm.matKhauCu}
            onChangeText={(v) => setPassForm({ ...passForm, matKhauCu: v })}
            placeholder="Nhập mật khẩu hiện tại"
          />

          <Text style={styles.inputLabel}>Mật khẩu mới *</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={passForm.matKhauMoi}
            onChangeText={(v) => setPassForm({ ...passForm, matKhauMoi: v })}
            placeholder="Tối thiểu 6 ký tự"
          />

          <Text style={styles.inputLabel}>Xác nhận mật khẩu mới *</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            value={passForm.xacNhanMatKhau}
            onChangeText={(v) => setPassForm({ ...passForm, xacNhanMatKhau: v })}
            placeholder="Nhập lại mật khẩu mới"
          />

          <Pressable
            style={styles.primaryBtn}
            onPress={handleSavePassword}
            disabled={loading}
          >
            <Text style={styles.primaryBtnText}>
              {loading ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
            </Text>
          </Pressable>
        </View>
      )}

      <Pressable
        style={styles.logoutBtn}
        onPress={() => {
          onClose();
          onLogout();
        }}
      >
        <Ionicons name="log-out-outline" size={18} color="#EF4444" />
        <Text style={styles.logoutBtnText}>Đăng xuất khỏi thiết bị</Text>
      </Pressable>
    </BottomSheetModal>
  );
};

export const styles = StyleSheet.create({
  headerWrap: {
    backgroundColor: theme.colors.darkHeader,
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 10
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    flexShrink: 1
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 2
  },
  osChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999
  },
  osChipText: {
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: '700'
  },
  avatarButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarLetter: {
    color: '#60A5FA',
    fontWeight: '800',
    fontSize: 15
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: isIOS ? 'rgba(255,255,255,0.96)' : '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 6,
    paddingHorizontal: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 8
      },
      android: {
        elevation: 12
      }
    })
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2
  },
  tabIconWrap: {
    width: 48,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  androidActivePill: {
    backgroundColor: '#DBEAFE'
  },
  tabLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2
  },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: isIOS ? '#E5E5EA' : '#E2E8F0',
    borderRadius: isIOS ? 10 : 12,
    padding: 3
  },
  segmentItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: isIOS ? 8 : 10,
    alignItems: 'center'
  },
  segmentItemActive: {
    backgroundColor: '#FFFFFF',
    ...theme.cardShadow
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B'
  },
  segmentTextActive: {
    color: theme.colors.primary,
    fontWeight: '700'
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start'
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700'
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end'
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 8
  },
  sheetGrabber: {
    width: 40,
    height: 5,
    borderRadius: 999,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 8
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A'
  },
  sheetCloseBtn: {
    padding: 4
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 5
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: theme.radius.input,
    paddingHorizontal: 12,
    paddingVertical: isIOS ? 11 : 9,
    fontSize: 15,
    color: '#0F172A',
    backgroundColor: '#FFFFFF',
    marginBottom: 12
  },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC'
  },
  choiceChipActive: {
    backgroundColor: theme.colors.primarySoft,
    borderColor: theme.colors.primary
  },
  choiceChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#475569'
  },
  choiceChipTextActive: {
    color: theme.colors.primary,
    fontWeight: '700'
  },
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15
  },
  adminInfoBox: {
    marginTop: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8
  },
  adminInfoRow: {
    fontSize: 14,
    color: '#334155'
  },
  logoutBtn: {
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: theme.radius.button,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  logoutBtnText: {
    color: '#DC2626',
    fontWeight: '700',
    fontSize: 14
  }
});
