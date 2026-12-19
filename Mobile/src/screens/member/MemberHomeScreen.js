import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  Pressable,
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../../theme/platformTheme';
import gymApi from '../../services/api';
import {
  formatCurrency,
  formatDate,
  getCurrentWeekDays,
  toDateInputString
} from '../../utils/formatUtils';
import { StatusBadge } from '../../components/MobileUI';

export const MemberHomeScreen = ({ onNavigateTab, onOpenAccount }) => {
  const [profile, setProfile] = useState(null);
  const [checkIns, setCheckIns] = useState([]);
  const [ptList, setPtList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [resProf, resCI, resPT] = await Promise.all([
        gymApi.getMyProfile(),
        gymApi.getMyCheckIns(),
        gymApi.getMyPTSchedules()
      ]);
      if (resProf.success) setProfile(resProf.data);
      if (resCI.success) setCheckIns(resCI.data || []);
      if (resPT.success) setPtList(resPT.data || []);
    } catch {
      // handled silently on refresh
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const weekDays = getCurrentWeekDays();
  let weekSessions = 0;
  let weekMinutes = 0;

  const weekSummary = weekDays.map((day) => {
    const matched = checkIns.filter(
      (ci) => ci.ThoiGianVao && toDateInputString(ci.ThoiGianVao) === day.dateString
    );
    const mins = matched.reduce((s, item) => s + (item.SoPhutTap || 0), 0);
    weekSessions += matched.length;
    weekMinutes += mins;
    return {
      ...day,
      active: matched.length > 0,
      minutes: mins
    };
  });

  return (
    <ScrollView
      style={styles.container}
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
      {/* Thẻ hội viên điện tử */}
      <View style={styles.memberPassCard}>
        <View style={styles.passTopRow}>
          <View>
            <Text style={styles.passTag}>THẺ HỘI VIÊN ĐIỆN TỬ</Text>
            <Text style={styles.passName}>{profile?.HoTen || 'Hội viên'}</Text>
            <Text style={styles.passCode}>
              Mã HV: #{profile?.MaHV} • TK: {profile?.TenDangNhap}
            </Text>
          </View>
          <Pressable style={styles.editIconBtn} onPress={onOpenAccount}>
            <Ionicons name="create-outline" size={18} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.passInfoGrid}>
          <View style={styles.passInfoItem}>
            <Ionicons name="call-outline" size={14} color="#93C5FD" />
            <Text style={styles.passInfoText}>{profile?.SoDienThoai || '-'}</Text>
          </View>
          <View style={styles.passInfoItem}>
            <Ionicons name="mail-outline" size={14} color="#93C5FD" />
            <Text style={styles.passInfoText} numberOfLines={1}>
              {profile?.Email || 'Chưa có email'}
            </Text>
          </View>
          <View style={styles.passInfoItem}>
            <Ionicons name="person-outline" size={14} color="#93C5FD" />
            <Text style={styles.passInfoText}>
              {profile?.GioiTinh || '-'} • {profile?.Tuoi ? `${profile.Tuoi} tuổi` : formatDate(profile?.NgaySinh)}
            </Text>
          </View>
        </View>
      </View>

      {/* 2 Thẻ KPI */}
      <View style={styles.kpiRow}>
        <View style={[styles.kpiCard, { borderLeftColor: '#10B981' }]}>
          <Text style={styles.kpiLabel}>Tổng chi tiêu</Text>
          <Text style={[styles.kpiValue, { color: '#059669' }]}>
            {formatCurrency(profile?.TongTienDaChi)}
          </Text>
        </View>
        <View style={[styles.kpiCard, { borderLeftColor: theme.colors.primary }]}>
          <Text style={styles.kpiLabel}>Ngày tham gia</Text>
          <Text style={styles.kpiValue}>{formatDate(profile?.NgayThamGia)}</Text>
        </View>
      </View>

      {/* Điểm danh 7 ngày trong tuần */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Điểm danh tuần này</Text>
            <Text style={styles.sectionSub}>
              {weekSessions} buổi tập • {weekMinutes} phút
            </Text>
          </View>
          <Pressable onPress={() => onNavigateTab('history')}>
            <Text style={styles.linkText}>Chi tiết</Text>
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {weekSummary.map((d) => (
            <View
              key={d.dateString}
              style={[styles.dayPill, d.active && styles.dayPillActive]}
            >
              <Text style={[styles.dayLabel, d.active && styles.dayLabelActive]}>
                {d.label}
              </Text>
              <Text style={[styles.dayDate, d.active && styles.dayLabelActive]}>
                {d.shortDate}
              </Text>
              <Ionicons
                name={d.active ? 'checkmark-circle' : 'ellipse-outline'}
                size={16}
                color={d.active ? '#10B981' : '#CBD5E1'}
                style={{ marginTop: 4 }}
              />
            </View>
          ))}
        </View>
      </View>

      {/* Lịch tập PT gần nhất */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Lịch tập cùng PT</Text>
          <Pressable onPress={() => onNavigateTab('pt')}>
            <Text style={styles.linkText}>+ Đặt lịch</Text>
          </Pressable>
        </View>

        {ptList.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có lịch hẹn PT nào.</Text>
        ) : (
          ptList.slice(0, 4).map((item) => (
            <View key={item.MaLich} style={styles.listRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.listTitle}>{item.TenPT} ({item.ChuyenMon})</Text>
                <Text style={styles.listSub}>
                  {formatDate(item.NgayTap)} • {item.GioBatDau} - {item.GioKetThuc}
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
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 16, paddingBottom: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  memberPassCard: {
    backgroundColor: '#1E3A8A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    ...theme.elevatedShadow
  },
  passTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  passTag: {
    color: '#93C5FD',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8
  },
  passName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4
  },
  passCode: {
    color: '#BFDBFE',
    fontSize: 12,
    marginTop: 2
  },
  editIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  passInfoGrid: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
    gap: 6
  },
  passInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  passInfoText: {
    color: '#E0F2FE',
    fontSize: 13
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.card,
    padding: 14,
    borderLeftWidth: 4,
    ...theme.cardShadow
  },
  kpiLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600'
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.card,
    padding: 16,
    marginBottom: 14,
    ...theme.cardShadow
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A'
  },
  sectionSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 13
  },
  weekRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4
  },
  dayPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  dayPillActive: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0'
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569'
  },
  dayDate: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 1
  },
  dayLabelActive: {
    color: '#065F46'
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9'
  },
  listTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A'
  },
  listSub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 12
  }
});

export default MemberHomeScreen;
