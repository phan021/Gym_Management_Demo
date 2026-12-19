import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  RefreshControl,
  StyleSheet,
  ActivityIndicator
} from 'react-native';
import theme from '../../theme/platformTheme';
import gymApi from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/formatUtils';
import { SegmentedTabs, StatusBadge } from '../../components/MobileUI';

export const MemberHistoryScreen = () => {
  const [tab, setTab] = useState('checkins'); // 'checkins' | 'payments'
  const [checkIns, setCheckIns] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [resCI, resPay] = await Promise.all([
        gymApi.getMyCheckIns(),
        gymApi.getMyPayments()
      ]);
      if (resCI.success) setCheckIns(resCI.data || []);
      if (resPay.success) setPayments(resPay.data || []);
    } catch {
      // ignore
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

  return (
    <View style={styles.container}>
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { label: `Check-in (${checkIns.length})`, value: 'checkins' },
            { label: `Thanh toán (${payments.length})`, value: 'payments' }
          ]}
        />
      </View>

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
        {tab === 'checkins' ? (
          checkIns.length === 0 ? (
            <Text style={styles.emptyText}>Chưa có nhật ký check-in nào.</Text>
          ) : (
            checkIns.map((ci) => (
              <View key={ci.MaCheckIn} style={styles.card}>
                <View style={styles.rowBetween}>
                  <Text style={styles.title}>Lượt tập #{ci.MaCheckIn}</Text>
                  <StatusBadge
                    label={ci.ThoiGianRa ? `${ci.SoPhutTap || 0} phút` : 'Đang tập'}
                    tone={ci.ThoiGianRa ? 'info' : 'success'}
                  />
                </View>
                <Text style={styles.sub}>Vào: {formatDateTime(ci.ThoiGianVao)}</Text>
                {ci.ThoiGianRa && (
                  <Text style={styles.sub}>Ra: {formatDateTime(ci.ThoiGianRa)}</Text>
                )}
              </View>
            ))
          )
        ) : payments.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có hóa đơn thanh toán nào.</Text>
        ) : (
          payments.map((tt) => (
            <View key={tt.MaTT} style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.title}>
                  #{tt.MaTT} • {tt.TenGoi}
                </Text>
                <StatusBadge
                  label={tt.TrangThai}
                  tone={
                    tt.TrangThai === 'Đã thanh toán'
                      ? 'success'
                      : tt.TrangThai === 'Đã hủy'
                        ? 'danger'
                        : 'warning'
                  }
                />
              </View>
              <Text style={styles.amount}>{formatCurrency(tt.SoTien)}</Text>
              <Text style={styles.sub}>
                {tt.PhuongThuc} • {formatDateTime(tt.NgayThanhToan)}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 16, paddingBottom: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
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
    alignItems: 'center',
    marginBottom: 6
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A'
  },
  amount: {
    fontSize: 16,
    fontWeight: '800',
    color: '#059669',
    marginBottom: 4
  },
  sub: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 32,
    fontSize: 14
  }
});

export default MemberHistoryScreen;
