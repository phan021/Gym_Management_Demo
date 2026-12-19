import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  TextInput,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../../theme/platformTheme';
import gymApi from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/formatUtils';
import {
  StatusBadge,
  BottomSheetModal,
  styles as uiStyles
} from '../../components/MobileUI';

export const AdminMembersScreen = () => {
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Chi tiết hội viên
  const [detail, setDetail] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // Thêm hội viên
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    hoTen: '',
    soDienThoai: '',
    email: '',
    gioiTinh: 'Nam',
    ngaySinh: '',
    diaChi: ''
  });

  const fetchMembers = useCallback(async () => {
    try {
      const res = await gymApi.getAllMembers(search);
      if (res.success) setMembers(res.data || []);
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleOpenDetail = async (maHV) => {
    setDetail(null);
    setIsDetailOpen(true);
    try {
      const res = await gymApi.getMemberDetail(maHV);
      if (res.success) setDetail(res.data);
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    }
  };

  const handleCreate = async () => {
    if (!form.hoTen.trim() || !form.soDienThoai.trim()) {
      Alert.alert('Thiếu thông tin', 'Họ tên và số điện thoại là bắt buộc.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await gymApi.createMember(form);
      if (res.success) {
        Alert.alert('Thành công', 'Đã thêm hội viên và tự động cấp tài khoản!');
        setIsCreateOpen(false);
        setForm({
          hoTen: '',
          soDienThoai: '',
          email: '',
          gioiTinh: 'Nam',
          ngaySinh: '',
          diaChi: ''
        });
        fetchMembers();
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm hội viên theo tên, SĐT, email..."
          placeholderTextColor="#94A3B8"
        />
        <Pressable
          style={styles.addBtn}
          onPress={() => setIsCreateOpen(true)}
        >
          <Ionicons name="person-add" size={18} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Thêm</Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchMembers();
              }}
            />
          }
        >
          {members.map((hv) => (
            <Pressable
              key={hv.MaHV}
              style={styles.card}
              onPress={() => handleOpenDetail(hv.MaHV)}
            >
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>
                    #{hv.MaHV} • {hv.HoTen}
                  </Text>
                  <Text style={styles.sub}>
                    {hv.GioiTinh} • {hv.Tuoi ? `${hv.Tuoi} tuổi` : '-'} • SĐT: {hv.SoDienThoai}
                  </Text>
                </View>
                <StatusBadge
                  label={hv.GoiHienTai || 'Chưa có gói'}
                  tone={hv.GoiHienTai ? 'success' : 'warning'}
                />
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.accountTag}>
                  TK: {hv.TenDangNhap || 'Chưa cấp'}
                </Text>
                <Text style={styles.spendText}>
                  Chi tiêu: {formatCurrency(hv.TongTienDaChi)}
                </Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {/* Modal Chi tiết Hội viên */}
      <BottomSheetModal
        visible={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        title="Hồ Sơ Chi Tiết Hội Viên"
      >
        {!detail ? (
          <ActivityIndicator
            size="small"
            color={theme.colors.primary}
            style={{ marginVertical: 20 }}
          />
        ) : (
          <View style={{ gap: 8 }}>
            <Text style={styles.detailLine}>
              Họ tên: <Text style={styles.bold}>{detail.HoTen}</Text> (#{detail.MaHV})
            </Text>
            <Text style={styles.detailLine}>
              Tài khoản: <Text style={styles.bold}>{detail.TenDangNhap || '-'}</Text>
            </Text>
            <Text style={styles.detailLine}>
              SĐT: <Text style={styles.bold}>{detail.SoDienThoai}</Text>
            </Text>
            <Text style={styles.detailLine}>
              Email: <Text style={styles.bold}>{detail.Email || '-'}</Text>
            </Text>
            <Text style={styles.detailLine}>
              Tuổi (UDF): <Text style={styles.bold}>{detail.Tuoi ? `${detail.Tuoi} tuổi` : '-'}</Text>
            </Text>
            <Text style={styles.detailLine}>
              Tổng chi tiêu (UDF):{' '}
              <Text style={[styles.bold, { color: '#059669' }]}>
                {formatCurrency(detail.TongTienDaChi)}
              </Text>
            </Text>

            <Text style={styles.subHeading}>Gói đã đăng ký</Text>
            {detail.danhSachDangKy?.length > 0 ? (
              detail.danhSachDangKy.map((dk) => (
                <View key={dk.MaDK} style={styles.miniItem}>
                  <Text style={styles.bold}>{dk.TenGoi}</Text>
                  <Text style={styles.sub}>
                    {formatDate(dk.NgayBatDau)} ➜ {formatDate(dk.NgayKetThuc)} ({dk.TrangThai})
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.sub}>Chưa có gói tập nào.</Text>
            )}
          </View>
        )}
      </BottomSheetModal>

      {/* Modal Thêm Hội viên mới */}
      <BottomSheetModal
        visible={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Thêm Hội Viên Mới"
      >
        <Text style={uiStyles.inputLabel}>Họ và tên *</Text>
        <TextInput
          style={uiStyles.input}
          value={form.hoTen}
          onChangeText={(v) => setForm({ ...form, hoTen: v })}
          placeholder="Nguyễn Văn A"
        />

        <Text style={uiStyles.inputLabel}>Số điện thoại *</Text>
        <TextInput
          style={uiStyles.input}
          keyboardType="phone-pad"
          value={form.soDienThoai}
          onChangeText={(v) => setForm({ ...form, soDienThoai: v })}
          placeholder="0901234567"
        />

        <Text style={uiStyles.inputLabel}>Email</Text>
        <TextInput
          style={uiStyles.input}
          keyboardType="email-address"
          autoCapitalize="none"
          value={form.email}
          onChangeText={(v) => setForm({ ...form, email: v })}
          placeholder="email@gmail.com"
        />

        <Text style={uiStyles.inputLabel}>Ngày sinh (YYYY-MM-DD)</Text>
        <TextInput
          style={uiStyles.input}
          value={form.ngaySinh}
          onChangeText={(v) => setForm({ ...form, ngaySinh: v })}
          placeholder="2003-05-12"
        />

        <Text style={uiStyles.inputLabel}>Giới tính</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          {['Nam', 'Nữ', 'Khác'].map((gt) => (
            <Pressable
              key={gt}
              onPress={() => setForm({ ...form, gioiTinh: gt })}
              style={[
                uiStyles.choiceChip,
                form.gioiTinh === gt && uiStyles.choiceChipActive
              ]}
            >
              <Text
                style={[
                  uiStyles.choiceChipText,
                  form.gioiTinh === gt && uiStyles.choiceChipTextActive
                ]}
              >
                {gt}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={uiStyles.primaryBtn}
          onPress={handleCreate}
          disabled={submitting}
        >
          <Text style={uiStyles.primaryBtnText}>
            {submitting ? 'Đang tạo...' : 'Lưu Hội Viên & Cấp Tài Khoản'}
          </Text>
        </Pressable>
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.input,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A'
  },
  addBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.input,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5
  },
  addBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13
  },
  listContent: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 28
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.card,
    padding: 15,
    marginBottom: 10,
    ...theme.cardShadow
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8
  },
  name: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A'
  },
  sub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  cardFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  accountTag: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary
  },
  spendText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#059669'
  },
  detailLine: {
    fontSize: 14,
    color: '#334155'
  },
  bold: {
    fontWeight: '700',
    color: '#0F172A'
  },
  subHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 10
  },
  miniItem: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  }
});

export default AdminMembersScreen;
