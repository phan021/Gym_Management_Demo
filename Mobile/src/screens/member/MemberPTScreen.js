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
import { formatDate, getTodayDateString, isPastDateTime } from '../../utils/formatUtils';
import {
  StatusBadge,
  BottomSheetModal,
  styles as uiStyles
} from '../../components/MobileUI';

const TIME_SLOTS = [
  { label: '07:00 - 08:00', start: '07:00', end: '08:00' },
  { label: '08:00 - 09:00', start: '08:00', end: '09:00' },
  { label: '09:00 - 10:00', start: '09:00', end: '10:00' },
  { label: '14:00 - 15:00', start: '14:00', end: '15:00' },
  { label: '16:00 - 17:00', start: '16:00', end: '17:00' },
  { label: '18:00 - 19:00', start: '18:00', end: '19:00' }
];

export const MemberPTScreen = () => {
  const [schedules, setSchedules] = useState([]);
  const [pts, setPts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [isBookOpen, setIsBookOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    maPT: null,
    ngayTap: getTodayDateString(),
    gioBatDau: '08:00',
    gioKetThuc: '09:00'
  });

  const fetchData = useCallback(async () => {
    try {
      const [resSch, resPT] = await Promise.all([
        gymApi.getMyPTSchedules(),
        gymApi.getActivePTs()
      ]);
      if (resSch.success) setSchedules(resSch.data || []);
      if (resPT.success) {
        const list = resPT.data || [];
        setPts(list);
        if (list.length > 0) {
          setForm((prev) => ({ ...prev, maPT: prev.maPT || list[0].MaPT }));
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

  const handleBookSubmit = async () => {
    if (!form.maPT || !form.ngayTap) {
      Alert.alert('Thiếu thông tin', 'Vui lòng chọn Huấn luyện viên và ngày tập.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.ngayTap.trim())) {
      Alert.alert('Ngày không hợp lệ', 'Vui lòng nhập ngày theo định dạng YYYY-MM-DD.');
      return;
    }
    if (isPastDateTime(form.ngayTap, form.gioBatDau)) {
      Alert.alert(
        'Thời gian không hợp lệ',
        'Không thể đặt lịch tập trong quá khứ. Vui lòng chọn ngày giờ từ hiện tại trở đi.'
      );
      return;
    }
    setSubmitting(true);
    try {
      const res = await gymApi.memberBookPT(form);
      if (res.success) {
        Alert.alert('Thành công', res.message || 'Đặt lịch PT thành công!');
        setIsBookOpen(false);
        fetchData();
      }
    } catch (err) {
      Alert.alert('Không thể đặt lịch', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = (maLich) => {
    Alert.alert('Hủy lịch PT', 'Bạn muốn hủy buổi tập này?', [
      { text: 'Đóng', style: 'cancel' },
      {
        text: 'Hủy lịch',
        style: 'destructive',
        onPress: async () => {
          try {
            const res = await gymApi.memberCancelPT(maLich);
            if (res.success) {
              fetchData();
            }
          } catch (err) {
            Alert.alert('Lỗi', err.message);
          }
        }
      }
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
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
        <Pressable
          style={styles.bookBannerBtn}
          onPress={() => setIsBookOpen(true)}
        >
          <Ionicons name="add-circle" size={22} color="#FFFFFF" />
          <Text style={styles.bookBannerText}>Đặt lịch tập mới cùng PT</Text>
        </Pressable>

        {schedules.length === 0 ? (
          <Text style={styles.emptyText}>Bạn chưa có lịch hẹn nào với PT.</Text>
        ) : (
          schedules.map((item) => (
            <View key={item.MaLich} style={styles.card}>
              <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ptName}>HLV: {item.TenPT}</Text>
                  <Text style={styles.ptSpec}>
                    {item.ChuyenMon} • SĐT: {item.SdtPT}
                  </Text>
                </View>
                <StatusBadge
                  label={item.TrangThai}
                  tone={
                    item.TrangThai === 'Hoàn thành'
                      ? 'success'
                      : item.TrangThai === 'Đã đặt'
                        ? 'info'
                        : 'danger'
                  }
                />
              </View>

              <View style={styles.bottomRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="calendar-outline" size={15} color="#64748B" />
                  <Text style={styles.dateText}>
                    {formatDate(item.NgayTap)} ({item.GioBatDau} - {item.GioKetThuc})
                  </Text>
                </View>

                {item.TrangThai === 'Đã đặt' && (
                  <Pressable
                    style={styles.cancelBtn}
                    onPress={() => handleCancel(item.MaLich)}
                  >
                    <Text style={styles.cancelText}>Hủy lịch</Text>
                  </Pressable>
                )}
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Bottom Sheet Đặt Lịch PT */}
      <BottomSheetModal
        visible={isBookOpen}
        onClose={() => setIsBookOpen(false)}
        title="Đặt lịch tập 1-1 cùng PT"
      >
        <Text style={uiStyles.inputLabel}>Chọn Huấn luyện viên (PT)</Text>
        <View style={{ gap: 8, marginBottom: 14 }}>
          {pts.map((pt) => {
            const selected = form.maPT === pt.MaPT;
            return (
              <Pressable
                key={pt.MaPT}
                onPress={() => setForm({ ...form, maPT: pt.MaPT })}
                style={[
                  styles.ptOption,
                  selected && styles.ptOptionActive
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.ptOptionName}>{pt.HoTen}</Text>
                  <Text style={styles.ptOptionSub}>
                    {pt.ChuyenMon} • {pt.KinhNghiem} năm kinh nghiệm
                  </Text>
                </View>
                <Ionicons
                  name={selected ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={selected ? theme.colors.primary : '#94A3B8'}
                />
              </Pressable>
            );
          })}
        </View>

        <Text style={uiStyles.inputLabel}>Ngày tập (YYYY-MM-DD)</Text>
        <TextInput
          style={uiStyles.input}
          value={form.ngayTap}
          onChangeText={(v) => setForm({ ...form, ngayTap: v })}
          placeholder="2026-12-20"
        />

        <Text style={uiStyles.inputLabel}>Chọn nhanh khung giờ</Text>
        <View style={styles.slotGrid}>
          {TIME_SLOTS.map((s) => {
            const active =
              form.gioBatDau === s.start && form.gioKetThuc === s.end;
            return (
              <Pressable
                key={s.label}
                onPress={() =>
                  setForm({ ...form, gioBatDau: s.start, gioKetThuc: s.end })
                }
                style={[
                  uiStyles.choiceChip,
                  active && uiStyles.choiceChipActive
                ]}
              >
                <Text
                  style={[
                    uiStyles.choiceChipText,
                    active && uiStyles.choiceChipTextActive
                  ]}
                >
                  {s.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={[uiStyles.primaryBtn, { marginTop: 16 }]}
          onPress={handleBookSubmit}
          disabled={submitting}
        >
          <Text style={uiStyles.primaryBtnText}>
            {submitting ? 'Đang kiểm tra trùng lịch...' : 'Xác nhận đặt lịch'}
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
  bookBannerBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
    ...theme.cardShadow
  },
  bookBannerText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800'
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.card,
    padding: 15,
    marginBottom: 12,
    ...theme.cardShadow
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8
  },
  ptName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A'
  },
  ptSpec: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  bottomRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155'
  },
  cancelBtn: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FECACA'
  },
  cancelText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700'
  },
  ptOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC'
  },
  ptOptionActive: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySoft
  },
  ptOptionName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A'
  },
  ptOptionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 32,
    fontSize: 14
  }
});

export default MemberPTScreen;
