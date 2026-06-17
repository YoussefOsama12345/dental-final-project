import { useAuthStore } from '@/store/authStore';
import { usePatientStore } from '@/store/patientStore';
import { useUserStore } from '@/store/userStore';
import { ThemeColors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { fontFamily, typography } from '@/theme/typography';
import { useThemedStyles } from '@/theme/useTheme';
import MaskedView from '@react-native-masked-view/masked-view';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.backgroundSecondary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.md,
      paddingBottom: spacing.md,
      backgroundColor: c.backgroundSecondary,
    },
    title: {
      ...typography.h3,
      color: c.textPrimary,
      fontSize: 20,
      fontWeight: 'bold',
      flex: 1,
      textAlign: 'center',
    },
    placeholder: {
      width: 40,
    },
    profileSection: {
      alignItems: 'center',
      paddingTop: spacing.md,
      paddingBottom: spacing.sectionGap,
    },
    profileImageContainer: {
      position: 'relative',
      width: 140,
      height: 140,
      alignItems: 'center',
      justifyContent: 'center',
    },
    borderImage: {
      position: 'absolute',
      width: 140,
      height: 140,
      top: 0,
      left: 0,
    },
    profileImage: {
      width: 120,
      height: 120,
      borderRadius: 60,
      zIndex: 1,
    },
    userName: {
      ...typography.h3,
      color: c.textPrimary,
      marginTop: spacing.md,
      textAlign: 'center',
      paddingHorizontal: spacing.lg,
    },
    bioRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 6,
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    bioChip: {
      ...typography.caption,
      color: c.textSecondary,
      backgroundColor: c.borderLight,
      paddingHorizontal: 10,
      paddingVertical: 3,
      borderRadius: spacing.cardRadius,
      fontFamily: fontFamily.medium,
    },
    optionsCard: {
      backgroundColor: c.surface,
      borderRadius: spacing.cardRadius,
      marginHorizontal: spacing.md,
      marginTop: 8,
      paddingVertical: 8,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
      paddingVertical: 14,
    },
    menuIcon: {
      width: 20,
      height: 20,
      marginEnd: 12,
    },
    menuIconRed: {
      tintColor: '#EF4444',
      width: 20,
      height: 20,
      marginEnd: 12,
    },
    menuText: {
      paddingStart: 10,
      flex: 1,
      ...typography.bodyLarge,
      fontFamily: fontFamily.medium,
      color: c.textPrimary,
    },
    menuTextRed: {
      color: '#EF4444',
    },
    arrowRight: {
      width: 14,
      height: 14,
    },
  });

const MyProfile = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuthStore();
  const { profile, fetchProfile, deleteAccount } = useUserStore();
  const { patientProfile, fetchMyProfile } = usePatientStore();
  const styles = useThemedStyles(createStyles);
  const { t } = useTranslation();

  useEffect(() => {
    fetchProfile().catch(() => {});
    fetchMyProfile().catch(() => {});
  }, [fetchProfile, fetchMyProfile]);

  const source = profile ?? user;
  const fullName = source ? `${source.first_name ?? ''} ${source.last_name ?? ''}`.trim() : '';
  const displayName =
    patientProfile?.name?.trim() || fullName || source?.email || t('profile.loading');

  const profilePicture =
    profile?.profile_picture_url ??
    profile?.profile_picture ??
    user?.profile_picture_url ??
    user?.profile_picture ??
    null;

  const handleLogout = () => {
    Alert.alert(t('profile.logoutTitle'), t('profile.logoutMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('profile.logout'),
        onPress: async () => {
          await logout();
          (navigation as any).reset({ index: 0, routes: [{ name: 'Login' }] });
        },
      },
    ]);
  };

  const menuItems = [
    {
      icon: require('../assets/images/editprofile.png'),
      label: t('profile.editProfile'),
      route: 'EditProfile',
    },
    {
      icon: require('../assets/images/settings.png'),
      label: t('profile.settings'),
      route: 'Settings',
    },
    {
      icon: require('../assets/images/medicalhistory.png'),
      label: t('profile.medicalHistory'),
      route: 'MedicalHistory',
    },
    {
      icon: require('../assets/images/pencil.png'),
      label: t('profile.appointments'),
      route: 'MyAppointments',
    },
    {
      icon: require('../assets/images/security.png'),
      label: t('profile.security'),
      route: 'Security',
    },
    {
      icon: require('../assets/images/help.png'),
      label: t('profile.helpAndSupport'),
      route: 'HelpSupport',
    },
    {
      icon: require('../assets/images/privacy.png'),
      label: t('profile.privacyPolicy'),
      route: 'Privacy',
    },
    {
      icon: require('../assets/images/trash.png'),
      label: t('profile.removeAccount'),
      route: 'removeAccount',
      isRed: true,
    },
    {
      icon: require('../assets/images/logout.png'),
      label: t('profile.logout'),
      route: 'logout',
      isRed: true,
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: spacing.bottomBarHeight }}
    >
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.placeholder} />
        <Text style={styles.title}>{t('profile.title')}</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.profileSection}>
        <View style={styles.profileImageContainer}>
          <Image
            source={require('../assets/images/border.png')}
            style={styles.borderImage}
            resizeMode="contain"
          />
          <Image
            source={
              profilePicture ? { uri: profilePicture } : require('../assets/images/profileicon.png')
            }
            style={styles.profileImage}
            resizeMode="cover"
          />
        </View>
        <Text style={styles.userName}>{displayName}</Text>
        {patientProfile?.date_of_birth || patientProfile?.gender ? (
          <View style={styles.bioRow}>
            {patientProfile.gender ? (
              <Text style={styles.bioChip}>
                {patientProfile.gender.charAt(0).toUpperCase() + patientProfile.gender.slice(1)}
              </Text>
            ) : null}
            {patientProfile.date_of_birth ? (
              <Text style={styles.bioChip}>{patientProfile.date_of_birth}</Text>
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={styles.optionsCard}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            activeOpacity={0.7}
            style={styles.menuItem}
            onPress={() => {
              if (item.route === 'removeAccount') {
                Alert.alert(t('profile.removeAccountTitle'), t('profile.removeAccountMessage'), [
                  { text: t('common.cancel'), style: 'cancel' },
                  {
                    text: t('common.delete'),
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await deleteAccount();
                        await logout();
                        (navigation as any).reset({
                          index: 0,
                          routes: [{ name: 'Login' }],
                        });
                      } catch (e: any) {
                        Alert.alert(
                          t('common.error'),
                          e?.message ?? t('profile.deleteAccountError')
                        );
                      }
                    },
                  },
                ]);
              } else if (item.route === 'logout') {
                handleLogout();
              } else {
                (navigation as any).navigate(item.route);
              }
            }}
          >
            {item.isRed ? (
              <Image source={item.icon} style={styles.menuIconRed} resizeMode="contain" />
            ) : (
              <MaskedView
                maskElement={
                  <Image source={item.icon} style={styles.menuIcon} resizeMode="contain" />
                }
              >
                <LinearGradient
                  colors={['#0EA5E9', '#10B981']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                >
                  <Image
                    source={item.icon}
                    style={[styles.menuIcon, { opacity: 0 }]}
                    resizeMode="contain"
                  />
                </LinearGradient>
              </MaskedView>
            )}
            <Text style={[styles.menuText, item.isRed && styles.menuTextRed]}>{item.label}</Text>
            {!item.isRed && (
              <MaskedView
                maskElement={
                  <Image
                    source={require('../assets/images/arrow-right2.png')}
                    style={styles.arrowRight}
                    resizeMode="contain"
                  />
                }
              >
                <LinearGradient
                  colors={['#0EA5E9', '#10B981']}
                  start={{ x: 0.5, y: 0 }}
                  end={{ x: 0.5, y: 1 }}
                >
                  <Image
                    source={require('../assets/images/arrow-right2.png')}
                    style={[styles.arrowRight, { opacity: 0 }]}
                    resizeMode="contain"
                  />
                </LinearGradient>
              </MaskedView>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

export default MyProfile;
