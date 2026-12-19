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
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';
import { StatusBadge } from '../../components/MobileUI';

export const AdminDashboardScreen = ({ onNavigateTab }) => {
  const [data, setData] = useState(null);
  const [yearly, setYearly] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const currentYear = new Date().getFullYear();
      const [resSum, resYear] = await Promise.all([
        gymApi.getDashboardSummary(),
        gymApi.getRevenue12Months(currentYear)
      ]);
      if (resSum.success) setData(resSum.data);
      if (resYear.success) setYearly(resYear.data || []);
    } catch {
      // handled on refresh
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

  const { tongQuan, doanhThuThangHienTai, topGoiTap, giaoDichMoi, checkInMoi } =
    data || {};
  const maxYearRev = Math.max(...yearly.map((m) => m.tongDoanhThu || 0), 1);

  const kpis = [
    {
      label: 'Hội viên',
      value: tongQuan?.TongHoiVien || 0,
      icon: 'people',
      bg: '#DBEAFE',
      color: '#2563EB'
    },
    {
      label: 'Gói hiệu lực',
      value: tongQuan?.GoiDangHoatDong || 0,
      icon: 'cube',
      bg: '#ECFDF5',
      color: '#10B981'
    },
    {
      label: 'Đang tập',
      value: tongQuan?.DangTapTrongGym || 0,
      icon: 'pulse',
      bg: '#F3E8FF',
      color: '#9333EA'
    },
    {
      label: 'Check-in hôm nay',
      value: tongQuan?.CheckInHomNay || 0,
      icon: 'checkmark-done-circle',
      bg: '#FEF3C7',
      color: '#D97706'
    }
  ];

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
      {/* Tổng doanh thu nổi bật */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroLabel}>TỔNG DOANH THU HỆ THỐNG</Text>
            <Text style={styles.heroValue}>
              {formatCurrency(tongQuan?.TongDoanhThu)}
            </Text>
          </View>
          <View style={styles.heroIconWrap}>
            <Ionicons name="trending-up" size={22} color="#4ADE80" />
          </View>
        </View>
        <View style={styles.heroDivider} />
        <Text style={styles.heroSub}>
          Tháng {doanhThuThangHienTai?.Thang}/{doanhThuThangHienTai?.Nam}:{' '}
          <Text style={{ color: '#4ADE80', fontWeight: '800' }}>
            {formatCurrency(doanhThuThangHienTai?.TongDoanhThu)}
          </Text>{' '}
          ({doanhThuThangHienTai?.SoGiaoDich || 0} HĐ)
        </Text>
      </View>

      {/* 4 KPI Grid */}
      <View style={styles.kpiGrid}>
        {kpis.map((item) => (
          <View key={item.label} style={styles.kpiBox}>
            <View style={[styles.kpiIcon, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={18} color={item.color} />
            </View>
            <Text style={styles.kpiVal}>{item.value}</Text>
            <Text style={styles.kpiText}>{item.label}</Text>
          </View>
        ))}
      </View>

      {/* Biểu đồ doanh thu 12 tháng mini */}
      {yearly.length > 0 && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>
            Biểu đồ doanh thu {yearly[0]?.nam || new Date().getFullYear()}
          </Text>
          <View style={styles.chartRow}>
            {yearly.map((m) => {
              const pct = Math.max(((m.tongDoanhThu || 0) / maxYearRev) * 100, 5);
              return (
                <View key={m.thang} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${pct}%`,
                          backgroundColor:
                            m.tongDoanhThu > 0 ? theme.colors.primary : '#E2E8F0'
                        }
                      ]}
                    />
                  </View>
                  <Text style={styles.barLabel}>{m.thang}</Text>
                </View>
              );
            })}
          </View>
        </View>
      )}

      {/* Top Gói Tập (SQL View) */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Gói tập phổ biến</Text>
          <StatusBadge label="SQL View" tone="success" />
        </View>
        {topGoiTap?.slice(0, 4).map((gt) => (
          <View key={gt.MaGoi} style={styles.listRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{gt.TenGoi}</Text>
              <Text style={styles.listSub}>
                {gt.ThoiHanThang} tháng • {formatCurrency(gt.Gia)}
              </Text>
            </View>
            <StatusBadge label={`${gt.SoLuotDangKy} lượt`} tone="info" />
          </View>
        ))}
      </View>

      {/* Check-in gần đây */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Check-in mới nhất</Text>
          <Pressable onPress={() => onNavigateTab('checkin')}>
            <Text style={styles.linkText}>Quầy Check-in</Text>
          </Pressable>
        </View>
        {checkInMoi?.map((ci) => (
          <View key={ci.MaCheckIn} style={styles.listRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{ci.TenHoiVien}</Text>
              <Text style={styles.listSub}>
                Vào: {formatDateTime(ci.ThoiGianVao)}
              </Text>
            </View>
            <StatusBadge
              label={ci.ThoiGianRa ? 'Đã ra' : 'Đang tập'}
              tone={ci.ThoiGianRa ? 'info' : 'success'}
            />
          </View>
        ))}
      </View>

      {/* Giao dịch gần nhất */}
      <View style={styles.sectionCard}>
        <Text style={[styles.sectionTitle, { marginBottom: 8 }]}>
          Giao dịch gần nhất
        </Text>
        {giaoDichMoi?.map((gd) => (
          <View key={gd.MaTT} style={styles.listRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.listTitle}>{gd.HoTen}</Text>
              <Text style={styles.listSub}>
                {gd.TenGoi} • {gd.PhuongThuc}
              </Text>
            </View>
            <Text style={styles.moneyText}>{formatCurrency(gd.SoTien)}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 16, paddingBottom: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    padding: 18,
    marginBottom: 14,
    ...theme.elevatedShadow
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  heroLabel: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6
  },
  heroValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4
  },
  heroIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(74, 222, 128, 0.14)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  heroDivider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginVertical: 12
  },
  heroSub: {
    color: '#CBD5E1',
    fontSize: 13
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14
  },
  kpiBox: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.card,
    padding: 14,
    ...theme.cardShadow
  },
  kpiIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  kpiVal: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A'
  },
  kpiText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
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
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A'
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 13
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 110,
    gap: 4,
    marginTop: 14
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%'
  },
  barTrack: {
    flex: 1,
    width: '72%',
    justifyContent: 'flex-end',
    backgroundColor: '#F8FAFC',
    borderRadius: 4,
    overflow: 'hidden'
  },
  barFill: {
    width: '100%',
    borderRadius: 4
  },
  barLabel: {
    fontSize: 9,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 5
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
  moneyText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#059669'
  }
});

export default AdminDashboardScreen;
