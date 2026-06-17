import Input from '@/components/Input';
import TopCircles from '@/components/TopCitrcles';
import { useAuthStore } from '@/store/authStore';
import { ThemeColors } from '@/theme/colors';
import { fontFamily, typography } from '@/theme/typography';
import { useThemeColors, useThemedStyles } from '@/theme/useTheme';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '../components/Button2';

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
      width: 220,
      height: 220,
      marginTop: -160,
    },
    title: {
      ...typography.h4,
      color: c.textPrimary,
      textAlign: 'center',
      marginTop: 16,
      marginBottom: 8,
    },
    hint: {
      ...typography.caption,
      fontFamily: fontFamily.regular,
      color: c.textTertiary,
      textAlign: 'center',
      marginBottom: 12,
      paddingHorizontal: 8,
    },
    inputWrapper: {
      width: '100%',
      marginTop: 4,
    },
    error: {
      ...typography.caption,
      fontFamily: fontFamily.semiBold,
      color: 'red',
      marginTop: 8,
    },
    btnWrapper: {
      width: '100%',
      marginTop: 15,
    },
  });

const ResetPassword = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const email: string = route.params?.email ?? '';
  const resetToken: string = route.params?.reset_token ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [retypePassword, setRetypePassword] = useState('');
  const [localError, setLocalError] = useState('');

  const { resetPasswordComplete, isLoading, error, clearError } = useAuthStore();
  const styles = useThemedStyles(createStyles);

  useEffect(() => {
    if (error) {
      Alert.alert(t('auth.resetPassword'), error, [{ text: t('common.ok'), onPress: clearError }]);
    }
  }, [error, clearError]);

  const handleReset = async () => {
    setLocalError('');

    if (!newPassword.trim() || !retypePassword.trim()) {
      setLocalError(t('auth.enterEmailAndPassword'));
      return;
    }
    if (newPassword !== retypePassword) {
      setLocalError(t('auth.passwordMismatch'));
      return;
    }
    if (newPassword.length < 8) {
      setLocalError(t('auth.passwordTooShort'));
      return;
    }

    try {
      await resetPasswordComplete({
        email,
        reset_token: resetToken,
        new_password: newPassword,
        confirm_password: retypePassword,
      });
      Alert.alert(t('common.success'), t('auth.passwordResetSuccess'), [
        { text: t('auth.login'), onPress: () => navigation.navigate('Login') },
      ]);
    } catch {}
  };

  return (
    <View style={styles.container}>
      <TopCircles />

      <Image
        source={require('../assets/resetPassword.png')}
        style={styles.image}
        resizeMode="contain"
      />

      <Text style={styles.title}>{t('auth.resetPassword')}</Text>

      <Text style={styles.hint}>{t('auth.resetPasswordSubtitle')}</Text>

      <View style={styles.inputWrapper}>
        <Input
          label={t('auth.newPassword')}
          value={newPassword}
          onChange={setNewPassword}
          placeholder={t('auth.newPasswordPlaceholder')}
          isPassword
        />
      </View>

      <View style={styles.inputWrapper}>
        <Input
          label={t('auth.confirmPassword')}
          value={retypePassword}
          onChange={setRetypePassword}
          placeholder={t('auth.confirmPasswordPlaceholder')}
          isPassword
        />
      </View>

      {localError.length > 0 && <Text style={styles.error}>{localError}</Text>}

      <View style={styles.btnWrapper}>
        <Button
          title={t('auth.resetPassword')}
          onPress={handleReset}
          loading={isLoading}
          disabled={!newPassword.trim() || !retypePassword.trim()}
          style={{ marginLeft: 20 }}
        />
      </View>
    </View>
  );
};

export default ResetPassword;
