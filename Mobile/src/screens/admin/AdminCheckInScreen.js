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
import { formatDateTime } from '../../utils/formatUtils';
import {
  SegmentedTabs,
  StatusBadge,
  BottomSheetModal
} from '../../components/MobileUI';

export const AdminCheckInScreen = () => {
  const [filterMode, setFilterMode] = useState('active'); // 'active' | 'all'
  const [checkIns, setCheckIns] = useState([]);
  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal chọn hội viên check-in nhanh
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [memberQuery, setMemberQuery] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [resCI, resHV] = await Promise.all([
        gymApi.getAllCheckIns({
          search,
          dangTap: filterMode === 'active' ? 'true' : undefined
        }),
        gymApi.getAllMembers()
      ]);
      if (resCI.success) setCheckIns(resCI.data || []);
      if (resHV.success) setMembers(resHV.data || []);
    } catch (err) {
      Alert.alert('Lỗi', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, filterMode]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCheckInMember = async (hv) => {
    try {
      const res = await gymApi.quickCheckIn(hv.MaHV);
      if (res.success) {
        Alert.alert('Check-in thành công', `${hv.HoTen} đã vào phòng tập.`);
        setIsPickerOpen(false);
        fetchData();
      }
    } catch (err) {
      Alert.alert('Từ chối Check-in', err.message);
    }
  };

  const handleCheckOut = async (ci) => {
    try {
      const res = await gymApi.quickCheckOut(ci.MaCheckIn);
      if (res.success) {
        Alert.alert('Check-out thành công', `Đã ghi nhận giờ ra cho ${ci.TenHoiVien}.`);
        fetchData();
      }
    } catch (err) {
      Alert.alert('Lỗi Check-out', err.message);
    }
  };

  const filteredMembers = members.filter((hv) => {
    const q = memberQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      hv.HoTen?.toLowerCase().includes(q) ||
      hv.SoDienThoai?.includes(q) ||
      String(hv.MaHV) === q
    );
  });

  return (
    <View style={styles.container}>
      <View style={styles.topControls}>
        <Pressable
          style={styles.scanBtn}
          onPress={() => {
            setMemberQuery('');
            setIsPickerOpen(true);
          }}
        >
          <Ionicons name="log-in-outline" size={22} color="#FFFFFF" />
          <Text style={styles.scanBtnText}>Quẹt thẻ / Check-in Hội viên vào tập</Text>
        </Pressable>

        <TextInput
          style={styles.searchBar}
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm theo tên hội viên hoặc SĐT..."
          placeholderTextColor="#94A3B8"
        />

        <SegmentedTabs
          value={filterMode}
          onChange={setFilterMode}
          options={[
            { label: 'Đang tập (Chưa ra)', value: 'active' },
            { label: 'Tất cả lịch sử', value: 'all' }
          ]}
        />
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
                fetchData();
              }}
            />
          }
        >
          {checkIns.length === 0 ? (
            <Text style={styles.emptyText}>
              {filterMode === 'active'
                ? 'Hiện không có hội viên nào đang tập trong phòng.'
                : 'Chưa có dữ liệu check-in.'}
            </Text>
          ) : (
            checkIns.map((ci) => (
              <View key={ci.MaCheckIn} style={styles.card}>
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>
                      #{ci.MaCheckIn} • {ci.TenHoiVien}
                    </Text>
                    <Text style={styles.sub}>SĐT: {ci.SdtHoiVien}</Text>
                  </View>
                  <StatusBadge
                    label={ci.ThoiGianRa ? `${ci.SoPhutTap || 0} phút` : 'Đang tập'}
                    tone={ci.ThoiGianRa ? 'info' : 'success'}
                  />
                </View>

                <Text style={styles.timeInfo}>
                  Vào: {formatDateTime(ci.ThoiGianVao)}
                </Text>
                {ci.ThoiGianRa ? (
                  <Text style={styles.timeInfo}>
                    Ra: {formatDateTime(ci.ThoiGianRa)}
                  </Text>
                ) : (
                  <Pressable
                    style={styles.checkOutBtn}
                    onPress={() => handleCheckOut(ci)}
                  >
                    <Ionicons name="log-out-outline" size={17} color="#B45309" />
                    <Text style={styles.checkOutText}>
                      Xác nhận Check-out ({ci.SoPhutTap || 0} phút)
                    </Text>
                  </Pressable>
                )}
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* Bottom Sheet Chọn Hội Viên Check-in */}
      <BottomSheetModal
        visible={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        title="Chọn Hội Viên Check-in (sp_CheckInHoiVien)"
      >
        <TextInput
          style={[styles.searchBar, { marginBottom: 12 }]}
          value={memberQuery}
          onChangeText={setMemberQuery}
          placeholder="Nhập tên, mã HV hoặc số điện thoại..."
          placeholderTextColor="#94A3B8"
        />

        {filteredMembers.slice(0, 25).map((hv) => (
          <Pressable
            key={hv.MaHV}
            style={styles.memberOption}
            onPress={() => handleCheckInMember(hv)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>
                #{hv.MaHV} - {hv.HoTen}
              </Text>
              <Text style={styles.sub}>
                {hv.SoDienThoai} • {hv.GoiHienTai || 'Chưa có gói hiệu lực'}
              </Text>
            </View>
            <StatusBadge
              label={hv.GoiHienTai ? 'Check-in' : 'Hết hạn'}
              tone={hv.GoiHienTai ? 'success' : 'warning'}
            />
          </Pressable>
        ))}
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topControls: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 10
  },
  scanBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.button,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...theme.cardShadow
  },
  scanBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15
  },
  searchBar: {
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.input,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A'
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
    marginBottom: 6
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
  timeInfo: {
    fontSize: 12,
    color: '#475569',
    marginTop: 3
  },
  checkOutBtn: {
    marginTop: 10,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 10,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  checkOutText: {
    color: '#B45309',
    fontWeight: '700',
    fontSize: 13
  },
  memberOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    gap: 8
  },
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 32,
    fontSize: 14
  }
});

export default AdminCheckInScreen;
