import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import theme from './src/theme/platformTheme';
import gymApi, {
  loadStoredUser,
  clearSession,
  saveSession,
  setOnUnauthorized
} from './src/services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AuthScreen from './src/screens/AuthScreen';
import {
  AppHeader,
  BottomTabBar,
  AccountSheetModal
} from './src/components/MobileUI';

// Member Screens
import MemberHomeScreen from './src/screens/member/MemberHomeScreen';
import MemberPackagesScreen from './src/screens/member/MemberPackagesScreen';
import MemberPTScreen from './src/screens/member/MemberPTScreen';
import MemberHistoryScreen from './src/screens/member/MemberHistoryScreen';

// Admin / Staff Screens
import AdminDashboardScreen from './src/screens/admin/AdminDashboardScreen';
import AdminCheckInScreen from './src/screens/admin/AdminCheckInScreen';
import AdminMembersScreen from './src/screens/admin/AdminMembersScreen';
import AdminOperationsScreen from './src/screens/admin/AdminOperationsScreen';

const ADMIN_TABS = [
  { id: 'dashboard', label: 'Tổng quan', icon: 'grid-outline', activeIcon: 'grid' },
  { id: 'checkin', label: 'Check-in', icon: 'qr-code-outline', activeIcon: 'qr-code' },
  { id: 'members', label: 'Hội viên', icon: 'people-outline', activeIcon: 'people' },
  { id: 'ops', label: 'Nghiệp vụ', icon: 'layers-outline', activeIcon: 'layers' }
];

const MEMBER_TABS = [
  { id: 'home', label: 'Hồ sơ', icon: 'person-outline', activeIcon: 'person' },
  { id: 'packages', label: 'Gói tập', icon: 'cube-outline', activeIcon: 'cube' },
  { id: 'pt', label: 'Lịch PT', icon: 'calendar-outline', activeIcon: 'calendar' },
  { id: 'history', label: 'Lịch sử', icon: 'time-outline', activeIcon: 'time' }
];

const TAB_TITLES = {
  dashboard: 'Tổng Quan Quản Trị',
  checkin: 'Quầy Điểm Danh Check-in',
  members: 'Quản Lý Hội Viên',
  ops: 'Đăng Ký Gói & Lịch PT',
  home: 'Cổng Hội Viên',
  packages: 'Gói Tập Thể Hình',
  pt: 'Đặt Lịch Huấn Luyện Viên',
  history: 'Nhật Ký Tập & Hóa Đơn'
};

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [activeTab, setActiveTab] = useState('');
  const [isAccountOpen, setIsAccountOpen] = useState(false);

  const isAdmin = user?.vaiTro === 'ADMIN' || user?.vaiTro === 'NHANVIEN';

  useEffect(() => {
    setOnUnauthorized(() => {
      setUser(null);
    });

    loadStoredUser()
      .then((savedUser) => {
        if (savedUser) {
          setUser(savedUser);
          const adminRole =
            savedUser.vaiTro === 'ADMIN' || savedUser.vaiTro === 'NHANVIEN';
          setActiveTab(adminRole ? 'dashboard' : 'home');
        }
      })
      .finally(() => setBooting(false));
  }, []);

  const handleAuthSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    const adminRole =
      loggedInUser.vaiTro === 'ADMIN' || loggedInUser.vaiTro === 'NHANVIEN';
    setActiveTab(adminRole ? 'dashboard' : 'home');
  };

  const handleLogout = async () => {
    await clearSession();
    setUser(null);
  };

  const handleRefreshUser = async () => {
    try {
      const res = await gymApi.getMe();
      if (res.success && res.data && user) {
        const updated = {
          ...user,
          hoTen: res.data.HoTen || user.hoTen,
          email: res.data.Email ?? '',
          soDienThoai: res.data.SoDienThoai || user.soDienThoai
        };
        const token = await AsyncStorage.getItem('gym_mobile_token');
        if (token) {
          await saveSession(token, updated);
        }
        setUser(updated);
      }
    } catch {
      // ignore
    }
  };

  if (booting) {
    return (
      <SafeAreaProvider>
        <View style={styles.bootCenter}>
          <StatusBar style="light" />
          <ActivityIndicator size="large" color="#3B82F6" />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!user) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <AuthScreen onAuthSuccess={handleAuthSuccess} />
      </SafeAreaProvider>
    );
  }

  const renderScreen = () => {
    if (isAdmin) {
      switch (activeTab) {
        case 'checkin':
          return <AdminCheckInScreen />;
        case 'members':
          return <AdminMembersScreen />;
        case 'ops':
          return <AdminOperationsScreen />;
        case 'dashboard':
        default:
          return <AdminDashboardScreen onNavigateTab={setActiveTab} />;
      }
    }

    switch (activeTab) {
      case 'packages':
        return <MemberPackagesScreen />;
      case 'pt':
        return <MemberPTScreen />;
      case 'history':
        return <MemberHistoryScreen />;
      case 'home':
      default:
        return (
          <MemberHomeScreen
            onNavigateTab={setActiveTab}
            onOpenAccount={() => setIsAccountOpen(true)}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      <View style={styles.appRoot}>
        <StatusBar style="light" />
        <AppHeader
          title={TAB_TITLES[activeTab] || 'Gym Master'}
          user={user}
          onOpenAccount={() => setIsAccountOpen(true)}
        />

        <View style={{ flex: 1 }}>{renderScreen()}</View>

        <BottomTabBar
          tabs={isAdmin ? ADMIN_TABS : MEMBER_TABS}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        <AccountSheetModal
          visible={isAccountOpen}
          onClose={() => setIsAccountOpen(false)}
          user={user}
          onLogout={handleLogout}
          onUserUpdated={handleRefreshUser}
        />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bootCenter: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center'
  },
  appRoot: {
    flex: 1,
    backgroundColor: theme.colors.background
  }
});
