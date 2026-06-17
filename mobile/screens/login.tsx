import GradientText from '@/components/GradientText';
import { useAuthStore } from '@/store/authStore';
import { ThemeColors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import Button from '../components/Button2';
import Input from '../components/Input';

const TopWave = ({ width }: { width: number }) => {
  const height = (width / 428) * 349;
  return (
    <Svg width={width} height={height} viewBox="0 0 428 349" preserveAspectRatio="xMidYMax slice">
      <Defs>
        <LinearGradient
          id="paint0_linear_223_6114"
          x1="213.5"
          y1="-19"
          x2="213.5"
          y2="272"
          gradientUnits="userSpaceOnUse"
        >
          <Stop offset="0" stopColor="#0095CF" />
          <Stop offset="1" stopColor="#04CF9E" />
        </LinearGradient>
      </Defs>

      <Path
        d="
        M99.1365 218.984
        C60.0133 216.798 -1 224.767 -1 224.767
        V-19
        H428
        V260.677
        C428 260.677 403.484 266.458 386.96 268.59
        C351.573 273.156 329.341 273.118 293.938 268.59
        C246.327 262.501 228.237 246.604 186.14 233.288
        C155.797 223.69 134.779 220.976 99.1365 218.984
        Z
      "
        fill="url(#paint0_linear_223_6114)"
      />
    </Svg>
  );
};

const FormHeader = () => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  return (
    <View>
      <Text style={styles.title}>{t('auth.login')}</Text>
      <View style={styles.titleUnderline} />
    </View>
  );
};

const CheckBox = ({ checked, onPress }: { checked: boolean; onPress: () => void }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={{ flexDirection: 'row', alignItems: 'center' }}
      onPress={onPress}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked && <View style={styles.checkboxInner} />}
      </View>
      <Text style={styles.rememberMeText}>{t('auth.rememberMe')}</Text>
    </TouchableOpacity>
  );
};

const SocialButtons = () => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={{ marginTop: 30, alignItems: 'center' }}>
      <Text style={styles.orLoginText}>{t('auth.loginWith')}</Text>

      <View style={styles.socialButtonsContainer}>
        <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
          <View style={styles.googleButton}>
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <Path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <Path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <Path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </Svg>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
          <View style={styles.facebookButton}>
            <Ionicons name="logo-facebook" size={24} color="#fff" />
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
          <View style={styles.xButton}>
            <Ionicons name="logo-twitter" size={24} color="#000" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const SignUpLink = ({ navigation }: { navigation: any }) => {
  const { t } = useTranslation();
  const styles = useThemedStyles(createStyles);
  return (
    <View style={{ marginTop: 30, alignItems: 'center', marginBottom: 40 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={styles.signUpText}>{t('auth.noAccount')}</Text>
        <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('Register')}>
          <GradientText style={{ ...typography.label }}>{t('auth.signUp')}</GradientText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    heroOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: 60,
    },
    heroTitle: {
      ...typography.display,
      color: c.textOnBrand,
      letterSpacing: 0.5,
    },
    heroSubtitle: {
      ...typography.bodyLarge,
      color: 'rgba(255, 255, 255, 0.85)',
      marginTop: 8,
    },
    title: {
      color: c.textPrimary,
      ...typography.display,
    },
    titleUnderline: {
      width: 60,
      height: 4,
      backgroundColor: '#04CF9E',
      marginTop: 8,
      borderRadius: 2,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderWidth: 2,
      borderColor: '#04CF9E',
      borderRadius: 4,
      marginRight: 8,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxChecked: {
      backgroundColor: c.surface,
    },
    checkboxInner: {
      width: 12,
      height: 12,
      backgroundColor: '#04CF9E',
      borderRadius: 2,
    },
    rememberMeText: {
      ...typography.body,
      color: c.textSecondary,
    },
    orLoginText: {
      ...typography.body,
      color: c.textSecondary,
      marginBottom: 16,
    },
    socialButtonsContainer: {
      flexDirection: 'row',
      gap: 16,
    },
    socialButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    googleButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: c.surface,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.border,
    },
    facebookButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: '#1877F2',
      justifyContent: 'center',
      alignItems: 'center',
    },
    xButton: {
      width: 56,
      height: 56,
      borderRadius: 28,
      backgroundColor: c.surface,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: c.border,
    },
    signUpText: {
      ...typography.body,
      color: c.textSecondary,
    },
  });

const Login = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { login, isLoading, error, clearError } = useAuthStore();
  const colors = useThemeColors();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);

  useEffect(() => {
    if (error) {
      Alert.alert(t('auth.loginFailed'), error, [{ text: t('common.ok'), onPress: clearError }]);
    }
  }, [error, clearError]);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(t('auth.validationError'), t('auth.enterEmailAndPassword'));
      return;
    }

    try {
      await login({ email: email.trim(), password });
      const { isDoctor: isDoctorNow } = useAuthStore.getState();
      navigation.reset({
        index: 0,
        routes: [{ name: isDoctorNow ? 'DoctorMainTabs' : 'MainTabs' }],
      });
    } catch {}
  };

  const { width } = useWindowDimensions();
  const waveHeight = (width / 428) * 349;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View>
        <TopWave width={width} />
        <View
          style={[
            {
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              justifyContent: 'center',
              alignItems: 'center',
              paddingBottom: 60,
            },
            { height: waveHeight },
          ]}
        >
          <Text style={{ ...typography.display, color: '#FFFFFF', letterSpacing: 0.5 }}>
            {t('auth.welcomeBack')}
          </Text>
          <Text
            style={{ ...typography.bodyLarge, color: 'rgba(255, 255, 255, 0.85)', marginTop: 8 }}
          >
            {t('auth.signInToContinue')}
          </Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 40, marginTop: -60 }}>
        <FormHeader />

        <View style={{ marginTop: 30 }}>
          <Input
            label={t('auth.email')}
            value={email}
            onChange={setEmail}
            placeholder={t('auth.emailPlaceholder')}
            keyboardType="email-address"
          />

          <Input
            label={t('auth.password')}
            value={password}
            onChange={setPassword}
            placeholder={t('auth.passwordPlaceholder')}
            isPassword
          />

          <View
            style={{
              marginTop: 20,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 5,
            }}
          >
            <CheckBox checked={rememberMe} onPress={() => setRememberMe(!rememberMe)} />

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => navigation.navigate('ForgetMyPassword')}
            >
              <GradientText style={{ ...typography.label }}>
                {t('auth.forgotPassword')}
              </GradientText>
            </TouchableOpacity>
          </View>

          <SocialButtons />

          <View style={{ marginTop: 30 }}>
            <Button
              title={t('auth.login')}
              onPress={handleLogin}
              loading={isLoading}
              style={{ marginLeft: 20 }}
            />
          </View>

          <SignUpLink navigation={navigation} />
        </View>
      </View>
    </View>
  );
};

export default Login;
