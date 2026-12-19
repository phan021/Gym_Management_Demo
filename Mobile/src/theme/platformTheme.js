import { Platform } from 'react-native';

export const isIOS = Platform.OS === 'ios';
export const isAndroid = Platform.OS === 'android';

// Hệ thống Design Tokens riêng biệt cho iOS (Apple HIG) và Android (Material Design 3)
export const theme = {
  isIOS,
  isAndroid,
  platformLabel: isIOS ? 'iOS' : isAndroid ? 'Android' : 'Mobile',
  colors: {
    primary: isIOS ? '#007AFF' : '#2563EB',
    primaryDark: '#1D4ED8',
    primarySoft: isIOS ? '#EBF5FF' : '#DBEAFE',
    background: isIOS ? '#F2F2F7' : '#F8FAFC',
    card: '#FFFFFF',
    darkHeader: '#0F172A',
    darkSurface: '#1E293B',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: isIOS ? '#E5E5EA' : '#E2E8F0',
    success: '#10B981',
    successSoft: '#ECFDF5',
    warning: '#F59E0B',
    warningSoft: '#FFFBEB',
    danger: '#EF4444',
    dangerSoft: '#FEF2F2',
    purple: '#8B5CF6',
    purpleSoft: '#F3E8FF'
  },
  radius: {
    card: isIOS ? 14 : 16,
    button: isIOS ? 12 : 24,
    input: isIOS ? 10 : 12,
    pill: 999
  },
  cardShadow: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.06,
      shadowRadius: 10
    },
    android: {
      elevation: 2
    },
    default: {}
  }),
  elevatedShadow: Platform.select({
    ios: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 18
    },
    android: {
      elevation: 6
    },
    default: {}
  })
};

export default theme;
