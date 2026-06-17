import Input from '@/components/Input';
import TopCircles from '@/components/TopCitrcles';
import { useAuthStore } from '@/store/authStore';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { ThemeColors } from '@/theme/colors';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../components/Button2';
import GradientText from '../components/GradientText';
import Header from '@/components/Header';

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      paddingHorizontal: 30,
      alignItems: 'center',
      width: '100%',
    },
    image: {
      width: 300,
      height: 300,
      marginTop: -220,
    },
    title: {
      ...typography.h4,
      color: c.textPrimary,
      textAlign: 'center',
      marginTop: 30,
    },
    enterYourRegisteredContainer: {
      width: 316,
      fontSize: 15,
      color: c.textPrimary,
      textAlign: 'center',
    },
    enterYourRegistered: {
      fontFamily: fontFamily.regular,
    },
    email: {
      fontFamily: fontFamily.semiBold,
    },
    inputWrapper: {
      width: '100%',
      marginTop: 10,
    },
    resendWrapper: {
      marginTop: 20,
    },
    resendContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    resendText: {
      ...typography.label,
      color: c.textPrimary,
    },
    resendGradientText: {
      ...typography.label,
      fontFamily: fontFamily.bold,
    },
    btnWrapper: {
      width: '100%',
      marginTop: 30,
    },
  });

const ForgetMyPassword = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { resetPassword, isLoading, error, clearError } = useAuthStore();
  const [email, setEmail] = useState('');
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    if (error) {
      Alert.alert(t('common.error'), error, [{ text: t('common.ok'), onPress: clearError }]);
    }
  }, [error, clearError]);

  const handleSend = async () => {
    if (!email.trim()) {
      Alert.alert(t('auth.validationError'), t('auth.invalidEmail'));
      return;
    }

    try {
      await resetPassword({ email: email.trim() });

      navigation.navigate('OTP', { fromForgetPassword: true, email: email.trim() });
    } catch {}
  };

  return (
    <View style={styles.container}>
      <TopCircles />
      <Header
        title=""
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          backgroundColor: 'transparent',
          zIndex: 10,
        }}
      />

      <Image
        source={require('../assets/forgetMyPassword.png')}
        style={styles.image}
        resizeMode="contain"
      />

      <Text style={styles.title}>{t('auth.forgotPasswordTitle')}</Text>

      <Text style={styles.enterYourRegisteredContainer}>
        <Text style={styles.enterYourRegistered}>{t('auth.forgotPasswordSubtitle')}</Text>
      </Text>

      <View style={styles.inputWrapper}>
        <Input
          label={t('auth.email')}
          value={email}
          onChange={setEmail}
          placeholder={t('auth.emailPlaceholder')}
          keyboardType="email-address"
        />
      </View>

      <View style={styles.resendWrapper}>
        <Resend navigation={navigation} styles={styles} t={t} />
      </View>

      <View style={styles.btnWrapper}>
        <Button
          title={t('auth.sendResetLink')}
          onPress={handleSend}
          loading={isLoading}
          style={{ marginLeft: 20 }}
        />
      </View>
    </View>
  );
};

const Resend = ({ navigation, styles, t }: any) => (
  <View style={styles.resendContainer}>
    <Text style={styles.resendText}>{t('auth.rememberMe')}?</Text>
    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
      <GradientText style={styles.resendGradientText}>{t('auth.login')}</GradientText>
    </TouchableOpacity>
  </View>
);

export default ForgetMyPassword;
