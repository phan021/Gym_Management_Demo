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
import {
  formatCurrency,
  formatDate,
  getTodayDateString
} from '../../utils/formatUtils';
import {
  SegmentedTabs,
  StatusBadge,
  BottomSheetModal,
  styles as uiStyles
} from '../../components/MobileUI';

export const AdminOperationsScreen = () => {
  const [tab, setTab] = useState('dangky'); // 'dangky' | 'lichpt'
  const [subscriptions, setSubscriptions] = useState([]);
  const [ptSchedules, setPtSchedules] = useState([]);
  const [members, setMembers] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal đăng ký gói mới cho hội viên
  const [isNewSubOpen, setIsNewSubOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subForm, setSubForm] = useState({
    maHV: null,
    maGoi: null,
    ngayBatDau: getTodayDateString(),
    phuongThuc: 'Chuyển khoản'
  });

  const fetchData = useCallback(async () => {
    try {
      const [resDK, resPT, resHV, resGoi] = await Promise.all([
        gymApi.getAllSubscriptions(),
        gymApi.getAllPTSchedules(),
        gymApi.getAllMembers(),
        gymApi.getActivePackages()
      ]);
      if (resDK.success) setSubscriptions(resDK.data || []);
      if (resPT.success) setPtSchedules(resPT.data || []);
      if (resHV.success) {
        const hvList = resHV.data || [];
        setMembers(hvList);
        if (hvList.length > 0) {
          setSubForm((prev) => ({ ...prev, maHV: prev.maHV || hvList[0].MaHV }));
        }
      }
      if (resGoi.success) {
        const goiList = resGoi.data || [];
        setPackages(goiList);
        if (goiList.length > 0) {
          setSubForm((prev) => ({ ...prev, maGoi: prev.maGoi || goiList[0].MaGoi }));
        }
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateSubscription = async () => {
    if (!subForm.maHV || !subForm.maGoi) {
      Alert.alert('Thiếu thông tin', 'Vui lòng chọn hội viên và gói tập.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await gymApi.adminCreateSubscription({
        ...subForm,
        tuDongThanhToan: true
      });
      if (res.success) {
        Alert.alert('Thành công', res.message || 'Đã đăng ký gói tập & xuất hóa đơn!');
        setIsNewSubOpen(false);
        fetchData();
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePTStatus = async (item, newStatus) => {
    try {
      const res = await gymApi.updatePTSchedule(item.MaLich, {
        trangThai: newStatus
      });
      if (res.success) {
        fetchData();
      }
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { label: `Đăng ký gói (${subscriptions.length})`, value: 'dangky' },
            { label: `Lịch PT (${ptSchedules.length})`, value: 'lichpt' }
          ]}
        />
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchData();
              }}
            />
          }
        >
          {tab === 'dangky' ? (
            <>
              <Pressable
                style={styles.actionBanner}
                onPress={() => setIsNewSubOpen(true)}
              >
                <Ionicons name="add-circle" size={20} color="#FFFFFF" />
                <Text style={styles.actionBannerText}>
                  Đăng ký gói & Thu tiền cho Hội viên
                </Text>
              </Pressable>

              {subscriptions.map((dk) => (
                <View key={dk.MaDK} style={styles.card}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.title}>
                        #{dk.MaDK} • {dk.TenHoiVien}
                      </Text>
                      <Text style={styles.sub}>
                        {dk.TenGoi} ({formatCurrency(dk.Gia)})
                      </Text>
                    </View>
                    <StatusBadge
                      label={dk.TrangThai}
                      tone={
                        dk.TrangThai === 'Đang hoạt động'
                          ? 'success'
                          : dk.TrangThai === 'Hết hạn'
                            ? 'warning'
                            : 'danger'
                      }
                    />
                  </View>
                  <Text style={styles.sub}>
                    {formatDate(dk.NgayBatDau)} ➜ {formatDate(dk.NgayKetThuc)}
                  </Text>
                </View>
              ))}
            </>
          ) : (
            ptSchedules.map((l) => (
              <View key={l.MaLich} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.title}>
                      #{l.MaLich} • HV: {l.TenHoiVien}
                    </Text>
                    <Text style={styles.sub}>
                      HLV: {l.TenPT} ({l.ChuyenMon})
                    </Text>
                  </View>
                  <StatusBadge
                    label={l.TrangThai}
                    tone={
                      l.TrangThai === 'Hoàn thành'
                        ? 'success'
                        : l.TrangThai === 'Đã đặt'
                          ? 'info'
                          : 'danger'
                    }
                  />
                </View>

                <Text style={styles.sub}>
                  {formatDate(l.NgayTap)} • {l.GioBatDau} - {l.GioKetThuc}
                </Text>

                {l.TrangThai === 'Đã đặt' && (
                  <View style={styles.ptActions}>
                    <Pressable
                      style={[styles.smallActionBtn, { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }]}
                      onPress={() => handleUpdatePTStatus(l, 'Hoàn thành')}
                    >
                      <Text style={{ color: '#059669', fontWeight: '700', fontSize: 12 }}>
                        ✓ Hoàn thành
                      </Text>
                    </Pressable>
                    <Pressable
                      style={[styles.smallActionBtn, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}
                      onPress={() => handleUpdatePTStatus(l, 'Đã hủy')}
                    >
                      <Text style={{ color: '#DC2626', fontWeight: '700', fontSize: 12 }}>
                        ✕ Hủy lịch
                      </Text>
                    </Pressable>
                  </View>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Modal Tạo Đăng Ký Gói */}
      <BottomSheetModal
        visible={isNewSubOpen}
        onClose={() => setIsNewSubOpen(false)}
        title="Đăng Ký Gói Tập Mới (Transaction)"
      >
        <Text style={uiStyles.inputLabel}>Chọn Hội viên</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: 12 }}
        >
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {members.slice(0, 20).map((hv) => (
              <Pressable
                key={hv.MaHV}
                onPress={() => setSubForm({ ...subForm, maHV: hv.MaHV })}
                style={[
                  uiStyles.choiceChip,
                  subForm.maHV === hv.MaHV && uiStyles.choiceChipActive
                ]}
              >
                <Text
                  style={[
                    uiStyles.choiceChipText,
                    subForm.maHV === hv.MaHV && uiStyles.choiceChipTextActive
                  ]}
                >
                  #{hv.MaHV} {hv.HoTen}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <Text style={uiStyles.inputLabel}>Chọn Gói tập</Text>
        <View style={{ gap: 8, marginBottom: 12 }}>
          {packages.map((gt) => (
            <Pressable
              key={gt.MaGoi}
              onPress={() => setSubForm({ ...subForm, maGoi: gt.MaGoi })}
              style={[
                styles.pkgSelectRow,
                subForm.maGoi === gt.MaGoi && styles.pkgSelectRowActive
              ]}
            >
              <Text style={{ fontWeight: '700', color: '#0F172A' }}>
                {gt.TenGoi} ({gt.ThoiHanThang}T)
              </Text>
              <Text style={{ fontWeight: '800', color: theme.colors.primary }}>
                {formatCurrency(gt.Gia)}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={uiStyles.inputLabel}>Ngày bắt đầu (YYYY-MM-DD)</Text>
        <TextInput
          style={uiStyles.input}
          value={subForm.ngayBatDau}
          onChangeText={(v) => setSubForm({ ...subForm, ngayBatDau: v })}
        />

        <Text style={uiStyles.inputLabel}>Phương thức thanh toán</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          {['Chuyển khoản', 'Tiền mặt', 'Thẻ'].map((pt) => (
            <Pressable
              key={pt}
              onPress={() => setSubForm({ ...subForm, phuongThuc: pt })}
              style={[
                uiStyles.choiceChip,
                subForm.phuongThuc === pt && uiStyles.choiceChipActive
              ]}
            >
              <Text
                style={[
                  uiStyles.choiceChipText,
                  subForm.phuongThuc === pt && uiStyles.choiceChipTextActive
                ]}
              >
                {pt}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={uiStyles.primaryBtn}
          onPress={handleCreateSubscription}
          disabled={submitting}
        >
          <Text style={uiStyles.primaryBtnText}>
            {submitting ? 'Đang xử lý...' : 'Xác nhận Đăng ký & Xuất hóa đơn'}
          </Text>
        </Pressable>
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 16, paddingBottom: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actionBanner: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12
  },
  actionBannerText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14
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
    gap: 8,
    marginBottom: 4
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A'
  },
  sub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  ptActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  smallActionBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center'
  },
  pkgSelectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC'
  },
  pkgSelectRowActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft
  }
});

export default AdminOperationsScreen;
