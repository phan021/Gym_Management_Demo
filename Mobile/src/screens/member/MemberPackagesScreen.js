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

export const MemberPackagesScreen = () => {
  const [subTab, setSubTab] = useState('catalog'); // 'catalog' | 'mine'
  const [packages, setPackages] = useState([]);
  const [myPackages, setMyPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal đăng ký gói
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [ngayBatDau, setNgayBatDau] = useState(getTodayDateString());
  const [phuongThuc, setPhuongThuc] = useState('Chuyển khoản');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [resGoi, resMine] = await Promise.all([
        gymApi.getActivePackages(),
        gymApi.getMySubscriptions()
      ]);
      if (resGoi.success) setPackages(resGoi.data || []);
      if (resMine.success) setMyPackages(resMine.data || []);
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

  const activeCurrent = myPackages
    .filter((p) => p.TrangThai === 'Đang hoạt động')
    .sort((a, b) => Number(b.Gia) - Number(a.Gia))[0];

  const handleOpenBuy = (pkg) => {
    if (
      activeCurrent &&
      (Number(pkg.Gia) < Number(activeCurrent.Gia) ||
        Number(pkg.ThoiHanThang) < Number(activeCurrent.ThoiHanThang))
    ) {
      Alert.alert(
        'Không thể hạ cấp gói',
        `Bạn đang sử dụng ${activeCurrent.TenGoi} (${formatCurrency(activeCurrent.Gia)}). Chỉ được phép nâng cấp lên gói có thời hạn và giá trị lớn hơn.`
      );
      return;
    }
    setSelectedPkg(pkg);
    setNgayBatDau(getTodayDateString());
  };

  const handleConfirmBuy = async () => {
    if (!selectedPkg) return;
    setSubmitting(true);
    try {
      const res = await gymApi.memberRegisterPackage({
        maGoi: selectedPkg.MaGoi,
        ngayBatDau,
        tuDongThanhToan: true,
        phuongThuc
      });
      if (res.success) {
        Alert.alert('Thành công', res.message || 'Đăng ký gói tập thành công!');
        setSelectedPkg(null);
        setSubTab('mine');
        fetchData();
      }
    } catch (err) {
      Alert.alert('Lỗi đăng ký', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelPackage = (maDK, tenGoi) => {
    Alert.alert(
      'Xác nhận hủy gói',
      `Bạn có chắc chắn muốn hủy "${tenGoi}" không?`,
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy gói',
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await gymApi.cancelSubscription(maDK);
              if (res.success) {
                Alert.alert('Đã hủy', 'Gói tập đã được hủy.');
                fetchData();
              }
            } catch (err) {
              Alert.alert('Lỗi', err.message);
            }
          }
        }
      ]
    );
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
      <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 6 }}>
        <SegmentedTabs
          value={subTab}
          onChange={setSubTab}
          options={[
            { label: `Gói tập (${packages.length})`, value: 'catalog' },
            { label: `Đã đăng ký (${myPackages.length})`, value: 'mine' }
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
        {subTab === 'catalog' ? (
          <>
            {activeCurrent && (
              <View style={styles.activeBanner}>
                <Ionicons name="checkmark-circle" size={18} color="#059669" />
                <Text style={styles.activeBannerText}>
                  Đang dùng: <Text style={{ fontWeight: '800' }}>{activeCurrent.TenGoi}</Text> ({formatCurrency(activeCurrent.Gia)})
                </Text>
              </View>
            )}

            {packages.map((pkg) => {
              const isSmaller =
                activeCurrent &&
                (Number(pkg.Gia) < Number(activeCurrent.Gia) ||
                  Number(pkg.ThoiHanThang) < Number(activeCurrent.ThoiHanThang));

              return (
                <View
                  key={pkg.MaGoi}
                  style={[styles.pkgCard, isSmaller && { opacity: 0.65 }]}
                >
                  <View style={styles.pkgTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pkgName}>{pkg.TenGoi}</Text>
                      <Text style={styles.pkgDuration}>
                        Thời hạn: {pkg.ThoiHanThang} tháng
                      </Text>
                    </View>
                    <Text style={styles.pkgPrice}>{formatCurrency(pkg.Gia)}</Text>
                  </View>

                  <Text style={styles.pkgDesc}>
                    {pkg.MoTa || 'Tập luyện không giới hạn cùng trang thiết bị hiện đại.'}
                  </Text>

                  <Pressable
                    style={[
                      styles.buyBtn,
                      isSmaller && { backgroundColor: '#CBD5E1' }
                    ]}
                    onPress={() => handleOpenBuy(pkg)}
                  >
                    <Text
                      style={[
                        styles.buyBtnText,
                        isSmaller && { color: '#475569' }
                      ]}
                    >
                      {isSmaller ? 'Đang dùng gói cao hơn' : 'Đăng ký gói này'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </>
        ) : myPackages.length === 0 ? (
          <Text style={styles.emptyText}>Bạn chưa đăng ký gói tập nào.</Text>
        ) : (
          myPackages.map((dk) => {
            const isActive = dk.TrangThai === 'Đang hoạt động';
            const isExpired = dk.TrangThai === 'Hết hạn';
            return (
              <View key={dk.MaDK} style={styles.pkgCard}>
                <View style={styles.pkgTop}>
                  <Text style={styles.pkgName}>
                    #{dk.MaDK} • {dk.TenGoi}
                  </Text>
                  <StatusBadge
                    label={dk.TrangThai}
                    tone={isActive ? 'success' : isExpired ? 'warning' : 'danger'}
                  />
                </View>

                <Text style={styles.pkgPrice}>{formatCurrency(dk.Gia)}</Text>
                <Text style={styles.pkgDesc}>
                  Hiệu lực: {formatDate(dk.NgayBatDau)} ➜ {formatDate(dk.NgayKetThuc)}
                </Text>

                {isActive && (
                  <View style={styles.myPkgFooter}>
                    <StatusBadge
                      label={
                        dk.SoNgayConLai > 0
                          ? `Còn ${dk.SoNgayConLai} ngày`
                          : 'Hết hạn hôm nay'
                      }
                      tone={dk.SoNgayConLai <= 7 ? 'warning' : 'success'}
                    />
                    <Pressable
                      style={styles.cancelBtn}
                      onPress={() => handleCancelPackage(dk.MaDK, dk.TenGoi)}
                    >
                      <Text style={styles.cancelBtnText}>Hủy gói</Text>
                    </Pressable>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Sheet xác nhận mua gói */}
      <BottomSheetModal
        visible={!!selectedPkg}
        onClose={() => setSelectedPkg(null)}
        title={`Đăng ký: ${selectedPkg?.TenGoi || ''}`}
      >
        <View style={styles.summaryBox}>
          <Text style={styles.pkgName}>{selectedPkg?.TenGoi}</Text>
          <Text style={[styles.pkgPrice, { marginTop: 4 }]}>
            {formatCurrency(selectedPkg?.Gia)} / {selectedPkg?.ThoiHanThang} tháng
          </Text>
        </View>

        <Text style={uiStyles.inputLabel}>Ngày bắt đầu (YYYY-MM-DD)</Text>
        <TextInput
          style={uiStyles.input}
          value={ngayBatDau}
          onChangeText={setNgayBatDau}
          placeholder="2026-12-19"
        />

        <Text style={uiStyles.inputLabel}>Phương thức thanh toán</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {['Chuyển khoản', 'Tiền mặt', 'Thẻ'].map((pt) => (
            <Pressable
              key={pt}
              onPress={() => setPhuongThuc(pt)}
              style={[
                uiStyles.choiceChip,
                phuongThuc === pt && uiStyles.choiceChipActive
              ]}
            >
              <Text
                style={[
                  uiStyles.choiceChipText,
                  phuongThuc === pt && uiStyles.choiceChipTextActive
                ]}
              >
                {pt}
              </Text>
            </Pressable>
          ))}
        </View>

        <Pressable
          style={uiStyles.primaryBtn}
          onPress={handleConfirmBuy}
          disabled={submitting}
        >
          <Text style={uiStyles.primaryBtnText}>
            {submitting ? 'Đang xử lý...' : 'Xác nhận đăng ký & Thanh toán'}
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
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12
  },
  activeBannerText: {
    color: '#065F46',
    fontSize: 13,
    flex: 1
  },
  pkgCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: theme.radius.card,
    padding: 16,
    marginBottom: 12,
    ...theme.cardShadow
  },
  pkgTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8
  },
  pkgName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A'
  },
  pkgDuration: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2
  },
  pkgPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.colors.primary
  },
  pkgDesc: {
    fontSize: 13,
    color: '#475569',
    marginTop: 8,
    lineHeight: 18
  },
  buyBtn: {
    marginTop: 14,
    backgroundColor: theme.colors.primary,
    paddingVertical: 11,
    borderRadius: theme.radius.button,
    alignItems: 'center'
  },
  buyBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14
  },
  myPkgFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cancelBtn: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8
  },
  cancelBtnText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '700'
  },
  summaryBox: {
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderRadius: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 32,
    fontSize: 14
  }
});

export default MemberPackagesScreen;
